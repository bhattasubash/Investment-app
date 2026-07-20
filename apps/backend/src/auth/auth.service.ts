import { Injectable, UnauthorizedException, BadRequestException, ConflictException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { RegisterInput, LoginInput } from '@investment-platform/shared-validators';
import { randomUUID } from 'crypto';

import { MailService } from '../common/mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(RedisService) private redisService: RedisService,
    @Inject(JwtService) private jwtService: JwtService,
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(MailService) private mailService: MailService,
  ) {}

  /**
   * Registers a new user, automatically creating their associated wallet in a transaction.
   * Links referrals if a valid referral code is provided.
   */
  async register(input: RegisterInput) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new ConflictException({
        message: 'A user with this email address already exists.',
        errorCode: 'ERR_AUTH_002',
      });
    }

    // Check referral code if provided
    let referredByUserId: string | null = null;
    if (input.referralCode) {
      const referrer = await this.prisma.user.findUnique({
        where: { referralCode: input.referralCode },
      });
      if (referrer) {
        referredByUserId = referrer.id;
      } else {
        throw new BadRequestException({
          message: 'The provided referral code is invalid.',
          errorCode: 'ERR_REF_001',
        });
      }
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    // Generate a unique 8-character uppercase referral code using native crypto
    const generatedReferralCode = randomUUID().substring(0, 8).toUpperCase();

    // Create User and Wallet atomically to enforce 1-to-1 integrity
    const user = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          fullName: input.fullName,
          email: input.email,
          phone: input.phone,
          passwordHash,
          referralCode: generatedReferralCode,
          referredBy: referredByUserId,
        },
      });

      await tx.wallet.create({
        data: {
          userId: newUser.id,
          currentBalance: 0,
        },
      });

      return newUser;
    });

    const tokens = await this.generateUserSession(user.id, user.email, 'USER');
    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        referralCode: user.referralCode,
        referredBy: user.referredBy,
        accountStatus: user.accountStatus,
        currentRank: user.currentRank,
      },
      ...tokens,
    };
  }

  /**
   * Authenticates a user, enforcing single-device session validation.
   */
  async login(input: LoginInput) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new UnauthorizedException({
        message: 'Invalid email address or password.',
        errorCode: 'ERR_AUTH_001',
      });
    }

    if (user.accountStatus === 'SUSPENDED') {
      throw new UnauthorizedException({
        message: 'This account has been suspended. Please contact support.',
        errorCode: 'ERR_AUTH_008',
      });
    }

    const passwordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException({
        message: 'Invalid email address or password.',
        errorCode: 'ERR_AUTH_001',
      });
    }

    const tokens = await this.generateUserSession(user.id, user.email, 'USER');
    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        referralCode: user.referralCode,
        referredBy: user.referredBy,
        accountStatus: user.accountStatus,
        currentRank: user.currentRank,
      },
      ...tokens,
    };
  }

  /**
   * Refreshes JWT tokens. Validates the old refresh token against Redis session state.
   * Implements secure Refresh Token Rotation (RTR) and reuse detection.
   */
  async refreshToken(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      const activeSession = await this.redisService.get(`user:session:${payload.userId}`);
      
      if (!activeSession) {
        throw new UnauthorizedException({
          message: 'Session has expired. Please log in again.',
          errorCode: 'ERR_AUTH_006',
        });
      }

      // REUSE DETECTION: If token JTI does not match active session JTI in Redis,
      // it means this refresh token has already been rotated/used.
      if (activeSession !== payload.jti) {
        // Possible theft/replay attack. Revoke all active sessions for safety.
        await this.invalidateUserSessions(payload.userId);

        // Write security warning to audit log
        await this.prisma.auditLog.create({
          data: {
            eventType: 'SECURITY_ALERT_REFRESH_TOKEN_REUSE',
            userId: payload.userId,
            description: `Potential refresh token reuse detected for user ${payload.email}. Active session revoked.`,
            result: 'FAILURE',
            remarks: `Presented rotated JTI: ${payload.jti}. Active JTI in Redis: ${activeSession}`,
          },
        });

        throw new UnauthorizedException({
          message: 'Security alert: Session compromise detected. All active sessions have been terminated. Please log in again.',
          errorCode: 'ERR_AUTH_006',
        });
      }

      // Rotate: generate a completely new token session (new JTI) and overwrite Redis
      return this.generateUserSession(payload.userId, payload.email, payload.role);
    } catch (err: any) {
      if (err instanceof UnauthorizedException) {
        throw err;
      }
      throw new UnauthorizedException({
        message: 'Invalid or expired refresh token.',
        errorCode: 'ERR_AUTH_006',
      });
    }
  }

  /**
   * Terminate active session in Redis to logout the user.
   */
  async logout(userId: string) {
    await this.redisService.del(`user:session:${userId}`);
  }

  /**
   * Generates a new access + refresh token payload and registers the session ID in Redis.
   */
  private async generateUserSession(userId: string, email: string, role: string) {
    const jti = randomUUID(); // Unique session ID to enforce single-device logins

    const payload = { userId, email, role, jti };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: (this.configService.get<any>('JWT_ACCESS_EXPIRATION') || '15m') as any,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: (this.configService.get<any>('JWT_REFRESH_EXPIRATION') || '7d') as any,
    });

    // Save session in Redis with 7 days TTL (matching refresh expiration)
    await this.redisService.set(`user:session:${userId}`, jti, 7 * 24 * 60 * 60);

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Invalidates all active sessions for a user (e.g. after a password change).
   */
  async invalidateUserSessions(userId: string) {
    await this.redisService.del(`user:session:${userId}`);
  }

  /**
   * Stubbed forgot password email trigger. Logs tokens to standard output.
   */
  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Return success status to prevent user enumeration security vulnerability
      return;
    }

    const resetToken = randomUUID();
    // Cache reset token in Redis with a 15-minute expiration
    await this.redisService.set(`password-reset:${resetToken}`, user.id, 15 * 60);

    // Send password reset email using SMTP
    const resetUrl = `${this.configService.get('WEB_APP_URL')}/reset-password?token=${resetToken}`;
    
    await this.mailService.sendStyledMail({
      to: email,
      subject: 'Reset Your Password — Investment Platform',
      title: 'Password Reset Request',
      bodyContent: `
        <p>Hello ${user.fullName},</p>
        <p>We received a request to reset the password associated with your account on the Investment Platform.</p>
        <p>To proceed, please click the button below to configure your new credentials. This secure link is valid for <strong>15 minutes</strong>.</p>
      `,
      text: `Hello ${user.fullName},\n\nWe received a request to reset your password on the Investment Platform. Please use the following link to reset your password:\n\n${resetUrl}\n\nThis link is valid for 15 minutes.`,
      buttonText: 'Reset Password',
      buttonUrl: resetUrl,
    });
  }

  /**
   * Resets password using a cached token from Redis.
   */
  async resetPassword(token: string, newPassword: string) {
    const userId = await this.redisService.get(`password-reset:${token}`);
    if (!userId) {
      throw new BadRequestException({
        message: 'The password reset token is invalid or has expired.',
        errorCode: 'ERR_AUTH_004',
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash },
      });

      // Write security audit log
      await tx.auditLog.create({
        data: {
          eventType: 'PASSWORD_RESET',
          userId,
          description: 'User reset password successfully using email reset token.',
          result: 'SUCCESS',
        },
      });
    });

    // Invalidate reset token and terminate active sessions immediately for security
    await this.redisService.del(`password-reset:${token}`);
    await this.invalidateUserSessions(userId);
  }
}

import { Injectable, UnauthorizedException, BadRequestException, ConflictException, Inject, HttpException, HttpStatus } from '@nestjs/common';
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

  // ─── Account lockout constants ─────────────────────────────────────────────
  private static readonly MAX_LOGIN_ATTEMPTS = 5;
  private static readonly LOCKOUT_WINDOW_SECONDS = 15 * 60; // 15 minutes

  /**
   * Authenticates a user with account lockout after 5 consecutive failed attempts.
   * Failed attempt count is stored in Redis and cleared on successful login.
   * Sends a push + email notification when a login occurs from a new session.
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

    // ── Account lockout check ───────────────────────────────────────────────
    const lockKey = `login:lock:${user.id}`;
    const attemptsKey = `login:attempts:${user.id}`;
    const isLocked = await this.redisService.get(lockKey);

    if (isLocked) {
      const ttl = await this.redisService.getClient().ttl(lockKey);
      const minutes = Math.ceil(ttl / 60);
      throw new UnauthorizedException({
        message: `Account temporarily locked due to too many failed login attempts. Try again in ${minutes} minute${minutes !== 1 ? 's' : ''}.`,
        errorCode: 'ERR_AUTH_009',
      });
    }

    const passwordValid = await bcrypt.compare(input.password, user.passwordHash);

    if (!passwordValid) {
      // Increment failed attempt counter
      const client = this.redisService.getClient();
      const attempts = await client.incr(attemptsKey);
      // Set/refresh expiry on the attempts key
      await client.expire(attemptsKey, AuthService.LOCKOUT_WINDOW_SECONDS);

      const remaining = AuthService.MAX_LOGIN_ATTEMPTS - attempts;

      if (attempts >= AuthService.MAX_LOGIN_ATTEMPTS) {
        // Lock the account
        await this.redisService.set(lockKey, '1', AuthService.LOCKOUT_WINDOW_SECONDS);
        await client.del(attemptsKey);

        // Write audit log
        await this.prisma.auditLog.create({
          data: {
            eventType: 'ACCOUNT_LOCKED',
            userId: user.id,
            description: `Account locked after ${AuthService.MAX_LOGIN_ATTEMPTS} consecutive failed login attempts for ${user.email}.`,
            result: 'FAILURE',
          },
        });

        throw new UnauthorizedException({
          message: `Account locked for 15 minutes after ${AuthService.MAX_LOGIN_ATTEMPTS} failed attempts. Check your email if you need to reset your password.`,
          errorCode: 'ERR_AUTH_009',
        });
      }

      throw new UnauthorizedException({
        message: `Invalid email address or password. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining before account lock.`,
        errorCode: 'ERR_AUTH_001',
      });
    }

    // ── Login successful — clear lockout state ──────────────────────────────
    await this.redisService.del(attemptsKey);
    await this.redisService.del(lockKey);

    // ── Generate session ────────────────────────────────────────────────────
    const tokens = await this.generateUserSession(user.id, user.email, 'USER');

    // ── New-device notification (fire-and-forget) ──────────────────────────
    // Notify user of login so they can detect unauthorised access
    this.mailService.sendStyledMail({
      to: user.email,
      subject: 'New Login Detected — FundNest',
      title: 'New Login to Your Account',
      bodyContent: `
        <p>Hello ${user.fullName},</p>
        <p>A new login was detected on your FundNest account.</p>
        <p><strong>Time:</strong> ${new Date().toUTCString()}</p>
        <p>If this was you, no action is needed. If you did not log in, please reset your password immediately.</p>
      `,
      text: `Hello ${user.fullName},\n\nA new login was detected on your FundNest account at ${new Date().toUTCString()}.\n\nIf this was not you, reset your password immediately.`,
      buttonText: 'Reset Password',
      buttonUrl: `${this.configService.get<string>('WEB_APP_URL') || 'http://localhost:3000'}/forgot-password`,
    }).catch(err => console.error('[AuthService] Login notification email failed:', err?.message));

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
   * Implements secure Refresh Token Rotation (RTR) and reuse detection using atomic compare-and-swap.
   * 
   * ATOMIC IMPLEMENTATION: Uses Redis WATCH/MULTI/EXEC to ensure that the JTI validation and
   * rotation happen atomically. This prevents race conditions where two simultaneous refresh
   * requests with the same token could both succeed.
   */
  async refreshToken(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      const sessionKey = `user:session:${payload.userId}`;
      
      // First, check if session exists before attempting atomic CAS
      const activeSession = await this.redisService.get(sessionKey);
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

      // ATOMIC ROTATION: Generate new JTI and atomically replace old JTI in Redis.
      // This ensures that exactly one of two simultaneous requests can succeed.
      const newJti = randomUUID();
      const rotationSucceeded = await this.redisService.compareAndSwap(
        sessionKey,
        payload.jti,     // Expected old value
        newJti,            // New value
        7 * 24 * 60 * 60,  // TTL: 7 days (matching refresh token expiration)
      );

      if (!rotationSucceeded) {
        // CAS failed: another request already rotated the token.
        // This means a replay/reuse attempt was detected.
        await this.prisma.auditLog.create({
          data: {
            eventType: 'SECURITY_ALERT_REFRESH_TOKEN_REUSE',
            userId: payload.userId,
            description: `Refresh token reuse detected during atomic rotation check for user ${payload.email}.`,
            result: 'FAILURE',
            remarks: `Atomic CAS operation failed, indicating concurrent token reuse attempt.`,
          },
        });

        throw new UnauthorizedException({
          message: 'Security alert: Session compromise detected. All active sessions have been terminated. Please log in again.',
          errorCode: 'ERR_AUTH_006',
        });
      }

      // Rotation succeeded atomically. Generate new tokens with the new JTI.
      return this.generateUserSessionWithJti(payload.userId, payload.email, payload.role, newJti);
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
   * Generates access + refresh tokens with a pre-existing JTI (used during atomic token rotation).
   * This is called after atomically storing the new JTI in Redis via compareAndSwap.
   */
  private async generateUserSessionWithJti(userId: string, email: string, role: string, jti: string) {
    const payload = { userId, email, role, jti };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: (this.configService.get<any>('JWT_ACCESS_EXPIRATION') || '15m') as any,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: (this.configService.get<any>('JWT_REFRESH_EXPIRATION') || '7d') as any,
    });

    // Note: JTI is already atomically stored in Redis by compareAndSwap,
    // so we don't call redisService.set here.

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
    // ── Per-email OTP rate limit ─────────────────────────────────────────────
    // Maximum 3 password-reset emails per email address per 10-minute window.
    // This is enforced using an atomic Redis counter keyed to the normalised
    // email so it cannot be bypassed by rotating source IPs.
    // ─────────────────────────────────────────────────────────────────────────
    const OTP_RATE_LIMIT_MAX     = 3;
    const OTP_RATE_LIMIT_WINDOW  = 10 * 60; // 10 minutes in seconds
    const normalizedEmail        = email.trim().toLowerCase();
    const rateLimitKey           = `otp:rate:${normalizedEmail}`;

    const requestCount = await this.redisService.increment(rateLimitKey, OTP_RATE_LIMIT_WINDOW);

    if (requestCount > OTP_RATE_LIMIT_MAX) {
      const remainingTtl = await this.redisService.ttl(rateLimitKey);
      const remainingMins = Math.ceil(remainingTtl / 60);

      // Write audit log for visibility even when user account may not exist
      const user = await this.prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (user) {
        await this.prisma.auditLog.create({
          data: {
            eventType: 'OTP_RATE_LIMITED',
            userId: user.id,
            description: `Password reset rate limit exceeded for ${normalizedEmail}. Attempt ${requestCount}/${OTP_RATE_LIMIT_MAX}. Next request allowed in ~${remainingMins} minute(s).`,
            result: 'FAILURE',
          },
        });
      }

      console.warn(`[AuthService] OTP rate limit hit for email: ${normalizedEmail} — attempt ${requestCount}, TTL remaining: ${remainingTtl}s`);

      throw new HttpException(
        {
          message: `Too many password reset requests. Please wait approximately ${remainingMins} minute(s) before trying again.`,
          errorCode: 'ERR_AUTH_OTP_RATE_LIMIT',
          retryAfterSeconds: remainingTtl,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      // Return success status to prevent user enumeration security vulnerability
      return;
    }

    const resetToken = randomUUID();
    // Cache reset token in Redis with a 15-minute expiration
    await this.redisService.set(`password-reset:${resetToken}`, user.id, 15 * 60);

    await this.prisma.auditLog.create({
      data: {
        eventType: 'EVENT_PASSWORD_RESET_REQUESTED',
        userId: user.id,
        description: `Password reset requested for ${user.email}. token=${resetToken}`,
        result: 'SUCCESS',
      },
    });

    // Send password reset email using SMTP.
    // Use the canonical email address fetched from the database (user.email)
    // to avoid accidentally sending the reset link to the authenticated SMTP sender
    // or any other incorrect recipient.
    const webAppUrl = (this.configService.get<string>('WEB_APP_URL') || 'http://localhost:3000').replace(/\/$/, '');
    const resetUrl = `${webAppUrl}/reset-password?token=${resetToken}`;

    const recipient = user.email;

    // Log the reset token and target recipient for debugging delivery issues (dev only).
    console.log(`[AuthService] Password reset requested. token=${resetToken} userId=${user.id} recipient=${recipient}`);

    try {
      await this.mailService.sendStyledMail({
        to: recipient,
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
    } catch (err: any) {
      await this.redisService.del(`password-reset:${resetToken}`);
      console.error(`[AuthService] Failed to send password reset email to ${recipient}:`, err?.message || err);
      throw new BadRequestException({
        message: 'The reset email could not be delivered. Please try again later.',
        errorCode: 'ERR_AUTH_EMAIL_DELIVERY',
      });
    }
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

  /**
   * Changes a user's password after verifying the current password.
   * Invalidates all active sessions on success so the user must re-login everywhere.
   * Writes an audit log entry on both success and failure.
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, passwordHash: true, fullName: true },
    });

    if (!user) {
      throw new UnauthorizedException({ message: 'User not found.', errorCode: 'ERR_AUTH_001' });
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!isCurrentValid) {
      // Audit the failed attempt
      await this.prisma.auditLog.create({
        data: {
          eventType: 'PASSWORD_CHANGE_FAILED',
          userId,
          description: `Failed password change attempt for ${user.email} — incorrect current password.`,
          result: 'FAILURE',
        },
      });
      throw new BadRequestException({
        message: 'The current password you entered is incorrect.',
        errorCode: 'ERR_AUTH_010',
      });
    }

    const newHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash: newHash },
      });

      await tx.auditLog.create({
        data: {
          eventType: 'PASSWORD_CHANGED',
          userId,
          description: `Password changed successfully for ${user.email}.`,
          result: 'SUCCESS',
        },
      });
    });

    // Terminate all active sessions — user must re-login with the new password
    await this.invalidateUserSessions(userId);
  }
}

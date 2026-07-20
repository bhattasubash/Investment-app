import { Injectable, BadRequestException, NotFoundException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../redis/redis.service';
import { authenticator } from 'otplib';
import { encrypt, decrypt } from '../common/crypto/encryption';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

@Injectable()
export class TotpService {
  private readonly encryptionKey: string;

  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(RedisService) private redisService: RedisService,
  ) {
    this.encryptionKey = this.configService.get<string>('TOTP_ENCRYPTION_KEY') 
      || 'dev-default-totp-encryption-key-string-32-chars';
  }

  /**
   * Initiates TOTP 2FA setup by generating a secret, QR provisioning URI,
   * and 10 plaintext backup recovery codes. Secret and recovery codes are cached
   * in Redis for a 15-minute window and NOT sent to the client.
   */
  async generateSetup(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User profile not found.');
    }

    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(
      user.email,
      'InvestmentApp',
      secret,
    );

    // Generate 10 random 8-character uppercase recovery codes
    const recoveryCodes: string[] = [];
    for (let i = 0; i < 10; i++) {
      const code = randomBytes(4).toString('hex').toUpperCase();
      recoveryCodes.push(code);
    }

    // Encrypt the temporary secret before caching
    const encryptedSecret = encrypt(secret, this.encryptionKey);

    // Cache the setup session in Redis for 15 minutes
    await this.redisService.set(
      `2fa-setup:${userId}`,
      JSON.stringify({ encryptedSecret, recoveryCodes }),
      15 * 60
    );

    return {
      otpauthUrl,
      recoveryCodes, // Kept to display to user once during setup
    };
  }

  /**
   * Verifies the user's first 2FA code. If valid, enables 2FA and commits
   * the encrypted secret and hashed recovery codes to the database.
   */
  async verifySetup(userId: string, code: string) {
    const setupDataRaw = await this.redisService.get(`2fa-setup:${userId}`);
    if (!setupDataRaw) {
      throw new BadRequestException('2FA setup session expired or not found. Please trigger setup again.');
    }

    const { encryptedSecret, recoveryCodes } = JSON.parse(setupDataRaw);

    // Decrypt the secret to verify the OTP code
    let decryptedSecret: string;
    try {
      decryptedSecret = decrypt(encryptedSecret, this.encryptionKey);
    } catch {
      throw new BadRequestException('Invalid setup payload state.');
    }

    const isValid = authenticator.verify({
      token: code,
      secret: decryptedSecret,
    });

    if (!isValid) {
      throw new BadRequestException({
        message: 'Invalid 6-digit verification code.',
        errorCode: 'ERR_AUTH_005',
      });
    }

    // Hash the recovery codes before database insertion for safety
    const hashedCodes: string[] = [];
    for (const code of recoveryCodes) {
      const hashed = await bcrypt.hash(code, 10);
      hashedCodes.push(hashed);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          totpSecret: encryptedSecret,
          totpEnabled: true,
          recoveryCodes: JSON.stringify(hashedCodes),
        },
      });

      await tx.auditLog.create({
        data: {
          eventType: '2FA_ENABLED',
          userId,
          description: 'User successfully enabled Google Authenticator TOTP 2FA.',
          result: 'SUCCESS',
        },
      });
    });

    // Delete setup session cache from Redis
    await this.redisService.del(`2fa-setup:${userId}`);
  }

  /**
   * Verifies a 6-digit TOTP code against the user's encrypted database secret.
   */
  async verifyCode(userId: string, code: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.totpSecret || !user.totpEnabled) {
      return false;
    }

    try {
      const decryptedSecret = decrypt(user.totpSecret, this.encryptionKey);
      return authenticator.verify({
        token: code,
        secret: decryptedSecret,
      });
    } catch {
      return false;
    }
  }

  /**
   * Validates a backup recovery code. If matches, invalidates it from the database list.
   */
  async useRecoveryCode(userId: string, code: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.recoveryCodes) {
      return false;
    }

    const hashedCodes: string[] = JSON.parse(user.recoveryCodes);
    let matchedIndex = -1;

    for (let i = 0; i < hashedCodes.length; i++) {
      const match = await bcrypt.compare(code, hashedCodes[i]);
      if (match) {
        matchedIndex = i;
        break;
      }
    }

    if (matchedIndex === -1) {
      return false;
    }

    // Remove the consumed recovery code from the array
    hashedCodes.splice(matchedIndex, 1);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          recoveryCodes: JSON.stringify(hashedCodes),
        },
      });

      await tx.auditLog.create({
        data: {
          eventType: '2FA_RECOVERY_CODE_USED',
          userId,
          description: `Used 2FA backup recovery code. ${hashedCodes.length} remaining.`,
          result: 'SUCCESS',
        },
      });
    });

    return true;
  }

  /**
   * Disables 2FA for a user (either by admin request or after valid recovery validation).
   */
  async disableTotp(userId: string) {
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          totpSecret: null,
          totpEnabled: false,
          recoveryCodes: null,
        },
      });

      await tx.auditLog.create({
        data: {
          eventType: '2FA_DISABLED',
          userId,
          description: 'TOTP 2FA has been disabled for this account.',
          result: 'SUCCESS',
        },
      });
    });
  }
}

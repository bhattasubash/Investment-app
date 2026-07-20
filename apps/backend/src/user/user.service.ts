import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import * as bcrypt from 'bcrypt';
import { UpdateProfileInput } from '@investment-platform/shared-validators';
import { ChangePasswordInput } from '@investment-platform/shared-validators';

@Injectable()
export class UserService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(RedisService) private redisService: RedisService,
  ) {}

  /**
   * Retrieves profile details for a specific user.
   */
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        referralCode: true,
        referredBy: true,
        accountStatus: true,
        currentRank: true,
        totpEnabled: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException({
        message: 'User profile not found.',
        errorCode: 'ERR_GEN_003',
      });
    }

    return user;
  }

  /**
   * Updates basic profile details (name and/or phone).
   */
  async updateProfile(userId: string, input: UpdateProfileInput) {
    const updateData: Partial<UpdateProfileInput> = {};
    if (input.fullName !== undefined) updateData.fullName = input.fullName;
    if (input.phone !== undefined) updateData.phone = input.phone;

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      referralCode: user.referralCode,
      referredBy: user.referredBy,
      accountStatus: user.accountStatus,
      currentRank: user.currentRank,
    };
  }

  /**
   * Updates user password, verifying current credentials and invalidating active session tokens.
   */
  async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException({
        message: 'User profile not found.',
        errorCode: 'ERR_GEN_003',
      });
    }

    const currentPasswordValid = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!currentPasswordValid) {
      throw new BadRequestException({
        message: 'The current password provided is incorrect.',
        errorCode: 'ERR_AUTH_001',
      });
    }

    const passwordHash = await bcrypt.hash(input.newPassword, 12);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash },
      });

      // Write security audit log
      await tx.auditLog.create({
        data: {
          eventType: 'PASSWORD_CHANGE',
          userId,
          description: 'User changed password successfully from profile settings.',
          result: 'SUCCESS',
        },
      });
    });

    // CRITICAL: Invalidate all existing sessions/refresh tokens for this user in Redis!
    await this.redisService.del(`user:session:${userId}`);
  }

  /**
   * Returns high-level stats for the user's dashboard.
   */
  async getDashboardSummary(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new NotFoundException({
        message: 'User wallet not found.',
        errorCode: 'ERR_GEN_003',
      });
    }

    // Query daily compounding history sum (compounded growth)
    const compoundingSum = await this.prisma.dailyCompounding.aggregate({
      where: { userId },
      _sum: {
        interestAmount: true,
      },
    });

    // Determine lock release eligibility countdown
    const firstApprovedDeposit = await this.prisma.deposit.findFirst({
      where: {
        userId,
        status: 'APPROVED',
      },
      orderBy: {
        approvalDate: 'asc',
      },
    });

    let lockDaysRemaining = 0;
    if (firstApprovedDeposit?.approvalDate) {
      const lockPeriodDays = 90;
      const expiryDate = new Date(firstApprovedDeposit.approvalDate);
      expiryDate.setDate(expiryDate.getDate() + lockPeriodDays);
      const diffMs = expiryDate.getTime() - Date.now();
      lockDaysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    }

    return {
      walletBalance: wallet.currentBalance.toString(),
      totalDeposited: wallet.totalDeposited.toString(),
      totalWithdrawn: wallet.totalWithdrawn.toString(),
      compoundedGrowth: (compoundingSum._sum.interestAmount || 0).toString(),
      pendingReferralEarnings: wallet.pendingReferral.toString(),
      totalReferralEarned: wallet.totalReferralEarned.toString(),
      lockDaysRemaining,
    };
  }
}

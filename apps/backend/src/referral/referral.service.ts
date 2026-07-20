import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../redis/redis.service';
import { Cron } from '@nestjs/schedule';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'crypto';

@Injectable()
export class ReferralService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(RedisService) private redisService: RedisService,
  ) {}

  /**
   * Generates a referral statistics summary for the logged-in user.
   */
  async getSummary(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { wallet: true },
    });

    if (!user || !user.wallet) {
      throw new NotFoundException('User profile or wallet not found.');
    }

    const webAppUrl = this.configService.get<string>('WEB_APP_URL') || 'http://localhost:3001';
    const referralLink = `${webAppUrl}/register?ref=${user.referralCode}`;

    // Total Invited Users
    const totalInvited = await this.prisma.user.count({
      where: { referredBy: userId },
    });

    // Active Investors: count referred users with at least one APPROVED deposit
    const activeInvestors = await this.prisma.user.count({
      where: {
        referredBy: userId,
        deposits: {
          some: { status: 'APPROVED' },
        },
      },
    });

    // Determine the next settlement date (5th of the next month)
    const nextSettlement = new Date();
    if (nextSettlement.getDate() >= 5) {
      nextSettlement.setMonth(nextSettlement.getMonth() + 1);
    }
    nextSettlement.setDate(5);
    nextSettlement.setUTCHours(0, 0, 0, 0);

    return {
      referralCode: user.referralCode,
      referralLink,
      totalInvited,
      verifiedUsers: totalInvited, // KYC removed, count equals invitees
      activeInvestors,
      pendingEarnings: user.wallet.pendingReferral.toString(),
      totalCreditedEarnings: user.wallet.totalReferralEarned.toString(),
      nextSettlementDate: nextSettlement.toISOString(),
    };
  }

  /**
   * Retrieves paginated referral commissions list.
   */
  async getHistory(userId: string) {
    const referrals = await this.prisma.referral.findMany({
      where: { referrerUserId: userId },
      include: {
        referred: {
          select: { fullName: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return referrals.map((r) => ({
      id: r.id,
      referredUserName: r.referred.fullName,
      referredUserEmail: r.referred.email,
      investmentAmount: r.investmentAmount.toString(),
      commissionAmount: r.commissionAmount.toString(),
      status: r.status,
      settlementDate: r.settlementDate,
      createdAt: r.createdAt,
    }));
  }

  /**
   * Calculates a 6% referral commission and adds it to the referrer's pending balance.
   * MUST be executed inside the parent transaction block of the approved deposit.
   */
  async calculateCommission(tx: Prisma.TransactionClient, referredUserId: string, amount: Prisma.Decimal) {
    const referredUser = await tx.user.findUnique({
      where: { id: referredUserId },
      select: { referredBy: true, email: true },
    });

    // If this user was not referred by anyone, no commission is calculated
    if (!referredUser || !referredUser.referredBy) {
      return;
    }

    const referrerId = referredUser.referredBy;
    const ratePercent = parseFloat(this.configService.get<string>('DEFAULT_REFERRAL_COMMISSION_PERCENT') || '6');
    const commissionRatio = new Prisma.Decimal(ratePercent).div(100);
    const commissionAmount = amount.mul(commissionRatio);

    // 1. Create a PENDING referral commission record
    await tx.referral.create({
      data: {
        referrerUserId: referrerId,
        referredUserId,
        investmentAmount: amount,
        commissionAmount,
        status: 'PENDING',
      },
    });

    // 2. Increment the referrer's pending referral balance in their wallet
    const referrerWallet = await tx.wallet.findUnique({
      where: { userId: referrerId },
    });

    if (referrerWallet) {
      await tx.wallet.update({
        where: { id: referrerWallet.id },
        data: {
          pendingReferral: referrerWallet.pendingReferral.add(commissionAmount),
        },
      });
    }
  }

  /**
   * Monthly referral settlement cron task. Runs on the 5th day of every month.
   * Consolidates and transfers pending commissions to wallet balances.
   */
  @Cron('0 0 5 * *') // Runs at 00:00 UTC on the 5th of every month
  async settleReferrals() {
    const now = new Date();
    const yearMonthStr = `${now.getFullYear()}-${now.getMonth() + 1}`; // YYYY-M
    const lockKey = `lock:referral:settlement:${yearMonthStr}`;
    const instanceId = randomUUID();

    const client = this.redisService.getClient();
    const acquired = await client.set(lockKey, instanceId, {
      NX: true,
      EX: 86400, // Lock active for 24 hours
    });

    if (!acquired) {
      console.log(`[Referrals] Settlement lock for ${yearMonthStr} already claimed by another node. Exiting.`);
      return;
    }

    console.log(`[Referrals] Lock claimed. Initiating monthly referral settlement...`);

    // Fetch all wallets with pending referral balances
    const wallets = await this.prisma.wallet.findMany({
      where: {
        pendingReferral: { gt: 0 },
      },
    });

    let successCount = 0;
    let failCount = 0;

    for (const wallet of wallets) {
      try {
        await this.prisma.$transaction(async (tx) => {
          // Lock the wallet row to protect current balances during mutations
          await tx.$executeRaw`SELECT * FROM wallets WHERE id = ${wallet.id}::uuid FOR UPDATE`;

          const activeWallet = await tx.wallet.findUnique({ where: { id: wallet.id } });
          if (!activeWallet || activeWallet.pendingReferral.lessThanOrEqualTo(0)) {
            return;
          }

          const pendingAmount = activeWallet.pendingReferral;
          const oldBalance = activeWallet.currentBalance;
          const newBalance = oldBalance.add(pendingAmount);
          const oldReferralEarned = activeWallet.totalReferralEarned;

          // 1. Move pending referral amount to main wallet balance and update lifetime counter
          await tx.wallet.update({
            where: { id: wallet.id },
            data: {
              currentBalance: newBalance,
              pendingReferral: 0,
              totalReferralEarned: oldReferralEarned.add(pendingAmount),
            },
          });

          const settlementDate = new Date();

          // 2. Mark all pending referrals for this referrer as settled
          await tx.referral.updateMany({
            where: {
              referrerUserId: wallet.userId,
              status: 'PENDING',
            },
            data: {
              status: 'SETTLED',
              settlementDate,
            },
          });

          // 3. Write transaction ledger entry
          await tx.transaction.create({
            data: {
              userId: wallet.userId,
              type: 'REFERRAL_SETTLEMENT',
              amount: pendingAmount,
              balanceBefore: oldBalance,
              balanceAfter: newBalance,
              status: 'COMPLETED',
              description: `Monthly referral settlement credited: ${pendingAmount} USDT.`,
            },
          });
        });

        successCount++;
      } catch (err: any) {
        console.error(`[Referrals] Failed to settle wallet for user ${wallet.userId}:`, err.message || err);
        failCount++;
      }
    }

    console.log(`[Referrals] Monthly settlement finished: ${successCount} processed, ${failCount} failed.`);
  }
}

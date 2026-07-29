import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { NotificationService } from '../notification/notification.service';
import { Cron } from '@nestjs/schedule';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'crypto';
import { DAILY_COMPOUNDING_RATE_RATIO } from '@investment-platform/shared-constants';

@Injectable()
export class CompoundingService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(RedisService) private redisService: RedisService,
    @Inject(NotificationService) private notificationService: NotificationService,
  ) {}

  /**
   * Automates daily 1% compounding growth at midnight UTC.
   * Leverages Redis distributed locks to ensure single-instance execution
   * and unique database constraints to prevent double-compounding.
   * Writes an audit log entry on completion and notifies each user.
   */
  @Cron('0 0 * * *') // Midnight UTC
  async runDailyCompounding() {
    const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const lockKey = `lock:compounding:${todayStr}`;
    const instanceId = randomUUID();

    // 1. Acquire distributed lock for 1 hour to prevent multi-server overlap
    const client = this.redisService.getClient();
    const acquired = await client.set(lockKey, instanceId, {
      NX: true,
      EX: 3600,
    });

    if (!acquired) {
      console.log(`[Compounding] Lock for ${todayStr} already claimed by another node. Exiting.`);
      return;
    }

    console.log(`[Compounding] Acquired lock for date ${todayStr}. Initiating daily processing...`);

    // 2. Fetch all active wallets with current balances
    const wallets = await this.prisma.wallet.findMany({
      where: {
        currentBalance: { gt: 0 },
      },
    });

    console.log(`[Compounding] Found ${wallets.length} active wallets for compounding growth.`);

    let successCount = 0;
    let failCount = 0;
    const notifiedUserIds: string[] = [];

    const rate = new Prisma.Decimal(String(DAILY_COMPOUNDING_RATE_RATIO)); // 1% daily interest

    for (const wallet of wallets) {
      try {
        const result = await this.prisma.$transaction(async (tx) => {
          // Lock the specific wallet row to block concurrent mutations during compounding
          await tx.$executeRaw`SELECT * FROM wallets WHERE id = ${wallet.id}::uuid FOR UPDATE`;

          const activeWallet = await tx.wallet.findUnique({
            where: { id: wallet.id },
          });

          if (!activeWallet || activeWallet.currentBalance.lessThanOrEqualTo(0)) {
            return null;
          }

          const previousBalance = activeWallet.currentBalance;
          const interest = previousBalance.mul(rate);
          const newBalance = previousBalance.add(interest);
          const now = new Date();

          // Update Wallet
          await tx.wallet.update({
            where: { id: wallet.id },
            data: {
              currentBalance: newBalance,
              lastCompoundDate: now,
            },
          });

          // Insert Compounding ledger record
          await tx.dailyCompounding.create({
            data: {
              userId: wallet.userId,
              previousBalance,
              growthRate: rate,
              interestAmount: interest,
              newBalance,
              executionDate: now,
            },
          });

          // Insert Transaction record
          await tx.transaction.create({
            data: {
              userId: wallet.userId,
              type: 'COMPOUNDING',
              amount: interest,
              balanceBefore: previousBalance,
              balanceAfter: newBalance,
              status: 'COMPLETED',
              description: `Daily 1% compounded growth interest credited.`,
            },
          });

          return { userId: wallet.userId, interest: interest.toFixed(4), newBalance: newBalance.toFixed(4) };
        });

        if (result) {
          successCount++;
          notifiedUserIds.push(result.userId);

          // Notify user of their daily compounding credit (fire-and-forget)
          this.notificationService.createNotification(
            result.userId,
            'WALLET_UPDATE' as any,
            'Daily Compound Interest Credited',
            `Your daily 1% compound interest of $${result.interest} USDT has been credited. Your new balance is $${result.newBalance} USDT.`,
          ).catch(err => console.error(`[Compounding] Notification failed for user ${result.userId}:`, err?.message));
        }
      } catch (err: any) {
        // Log individual errors (e.g. duplicate unique index violation on compounding date)
        // without halting the entire compounding batch execution for other users.
        console.error(`[Compounding] Failed processing wallet ${wallet.id}:`, err.message || err);
        failCount++;
      }
    }

    console.log(`[Compounding] Completed daily run: ${successCount} successful, ${failCount} failed.`);

    // 3. Write audit log for the entire cron run
    await this.prisma.auditLog.create({
      data: {
        eventType: 'CRON_COMPOUNDING_COMPLETED',
        description: `Daily compounding cron completed for ${todayStr}. Success: ${successCount}, Failed: ${failCount}, Total wallets: ${wallets.length}.`,
        result: failCount === 0 ? 'SUCCESS' : 'FAILURE',
        remarks: failCount > 0
          ? `${failCount} of ${wallets.length} wallets failed to compound. ${successCount} were processed successfully. Check server logs for details.`
          : `All ${successCount} wallets compounded successfully.`,
      },
    });
  }
}


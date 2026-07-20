import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WalletService {
  constructor(@Inject(PrismaService) private prisma: PrismaService) {}

  /**
   * Retrieves high-level wallet details.
   */
  async getWalletSummary(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new NotFoundException({
        message: 'Wallet not found.',
        errorCode: 'ERR_GEN_003',
      });
    }

    // Sum compounding growth
    const growthAgg = await this.prisma.dailyCompounding.aggregate({
      where: { userId },
      _sum: { interestAmount: true },
    });

    // Sum approved deposits
    const depositAgg = await this.prisma.deposit.aggregate({
      where: { userId, status: 'APPROVED' },
      _sum: { amount: true },
    });

    // Sum approved withdrawals
    const withdrawalAgg = await this.prisma.withdrawal.aggregate({
      where: { userId, status: 'APPROVED' },
      _sum: { requestedAmount: true },
    });

    return {
      currentBalance: wallet.currentBalance.toString(),
      totalDeposited: (depositAgg._sum.amount || 0).toString(),
      totalWithdrawn: (withdrawalAgg._sum.requestedAmount || 0).toString(),
      todaysGrowth: '0.00000000', // Place holder, compounding CRON calculates this daily
      totalCompoundedGrowth: (growthAgg._sum.interestAmount || 0).toString(),
      pendingReferralEarnings: wallet.pendingReferral.toString(),
      totalCreditedReferralEarnings: wallet.totalReferralEarned.toString(),
      availableWithdrawalBalance: wallet.currentBalance.toString(), // Subject to 90-day lock check inside withdraw controller
    };
  }

  /**
   * Returns current active balance as a precise decimal string.
   */
  async getWalletBalance(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
      select: { currentBalance: true },
    });

    if (!wallet) {
      throw new NotFoundException({
        message: 'Wallet not found.',
        errorCode: 'ERR_GEN_003',
      });
    }

    return wallet.currentBalance.toString();
  }

  /**
   * Returns paginated transaction history records.
   */
  async getWalletHistory(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [transactions, total] = await this.prisma.$transaction([
      this.prisma.transaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({
        where: { userId },
      }),
    ]);

    const formattedTransactions = transactions.map((tx) => ({
      id: tx.id,
      userId: tx.userId,
      type: tx.type,
      amount: tx.amount.toString(),
      balanceBefore: tx.balanceBefore.toString(),
      balanceAfter: tx.balanceAfter.toString(),
      status: tx.status,
      description: tx.description,
      referenceNumber: tx.referenceNumber,
      createdAt: tx.createdAt.toISOString(),
    }));

    return {
      transactions: formattedTransactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

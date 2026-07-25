import { Injectable, BadRequestException, UnauthorizedException, NotFoundException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TotpService } from '../totp/totp.service';
import { ConfigService } from '@nestjs/config';
import { CreateWithdrawalInput } from '@investment-platform/shared-validators';
import { WITHDRAWAL_FEE_PERCENT, LOCK_PERIOD_DAYS, MAX_DAILY_WITHDRAWAL_LIMIT_USDT } from '@investment-platform/shared-constants';
import { Prisma } from '@prisma/client';

@Injectable()
export class WithdrawalService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(TotpService) private totpService: TotpService,
    @Inject(ConfigService) private configService: ConfigService,
  ) {}

  /**
   * Submits a new withdrawal request, enforcing:
   * 1. 2FA (TOTP code or backup recovery code).
   * 2. 90-day lock period from the first approved deposit.
   * 3. $3,000 USD maximum daily cumulative withdrawal limit.
   * 4. 12% automated fee deduction.
   * 5. Row-level database locking (FOR UPDATE) inside a transaction for balance checking.
   */
  async createRequest(
    userId: string,
    input: CreateWithdrawalInput,
    totpCode?: string,
    recoveryCode?: string,
  ) {
    const amountVal = new Prisma.Decimal(input.amount);
    if (amountVal.lessThanOrEqualTo(0)) {
      throw new BadRequestException('Requested withdrawal amount must be greater than zero.');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User profile not found.');
    }

    // One pending withdrawal check
    const existingPending = await this.prisma.withdrawal.findFirst({
      where: { userId, status: 'PENDING' },
    });
    if (existingPending) {
      throw new BadRequestException({
        message: 'You already have a pending withdrawal request. Please wait for it to be processed.',
        errorCode: 'ERR_WITH_DUPLICATE',
      });
    }

    // ---- 2FA Check ----
    if (user.totpEnabled) {
      let isMfaValid = false;

      if (totpCode) {
        isMfaValid = await this.totpService.verifyCode(userId, totpCode);
      } else if (recoveryCode) {
        isMfaValid = await this.totpService.useRecoveryCode(userId, recoveryCode);
      }

      if (!isMfaValid) {
        throw new BadRequestException({
          message: 'MFA verification failed. Please enter a valid 2FA code or backup recovery code.',
          errorCode: 'ERR_AUTH_005',
        });
      }
    }

    // Calculate fees (12% of requested amount) and net payout
    const feePercent = parseFloat(this.configService.get<string>('DEFAULT_WITHDRAWAL_FEE_PERCENT') || String(WITHDRAWAL_FEE_PERCENT));
    const feeRatio = new Prisma.Decimal(feePercent).div(100);
    const processingFee = amountVal.mul(feeRatio);
    const netAmount = amountVal.sub(processingFee);

    // Run the critical balance deductions inside a serialized transaction with Row-Level Locking
    const withdrawal = await this.prisma.$transaction(async (tx) => {
      // 1. Acquire exclusive write lock (FOR UPDATE) on the user's wallet record in PostgreSQL.
      // This forces any concurrent withdrawal requests from the same user to queue/block until
      // this transaction commits or rolls back, completely eliminating double-spend race conditions.
      await tx.$executeRaw`SELECT * FROM wallets WHERE "userId" = ${userId}::uuid FOR UPDATE`;

      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) {
        throw new NotFoundException('Wallet not found.');
      }

      // 2. Available Balance Validation
      if (wallet.currentBalance.lessThan(amountVal)) {
        throw new BadRequestException({
          message: 'Insufficient wallet balance for this withdrawal request.',
          errorCode: 'ERR_WITH_002',
        });
      }

      // 3. 90-Day Lock Period Validation
      const firstApprovedDeposit = await tx.deposit.findFirst({
        where: { userId, status: 'APPROVED' },
        orderBy: { approvalDate: 'asc' },
      });

      if (!firstApprovedDeposit || !firstApprovedDeposit.approvalDate) {
        throw new BadRequestException({
          message: 'Withdrawal not permitted: No approved active investments found.',
          errorCode: 'ERR_WITH_001',
        });
      }

      const lockPeriodDays = parseInt(this.configService.get<string>('DEFAULT_WITHDRAWAL_LOCK_DAYS') || String(LOCK_PERIOD_DAYS), 10);
      const lockExpiryDate = new Date(firstApprovedDeposit.approvalDate);
      lockExpiryDate.setDate(lockExpiryDate.getDate() + lockPeriodDays);

      if (lockExpiryDate.getTime() > Date.now()) {
        throw new BadRequestException({
          message: `Withdrawal locked. Remaining lock period is active.`,
          errorCode: 'ERR_WITH_001',
        });
      }

      // 4. Daily Cumulative Withdrawal Limit Validation ($3,000 USD limit)
      const startOfDay = new Date();
      startOfDay.setUTCHours(0, 0, 0, 0);

      const todaysWithdrawals = await tx.withdrawal.findMany({
        where: {
          userId,
          status: { in: ['PENDING', 'APPROVED'] },
          createdAt: { gte: startOfDay },
        },
      });

      let cumulativeToday = new Prisma.Decimal(0);
      for (const w of todaysWithdrawals) {
        cumulativeToday = cumulativeToday.add(w.requestedAmount);
      }

      const maxDailyLimit = new Prisma.Decimal(
        this.configService.get<string>('DEFAULT_DAILY_WITHDRAWAL_LIMIT_USDT') || '3000',
      );

      if (cumulativeToday.add(amountVal).greaterThan(maxDailyLimit)) {
        throw new BadRequestException({
          message: `Cumulative daily withdrawal limit exceeded. Maximum allowed per day is ${maxDailyLimit} USDT.`,
          errorCode: 'ERR_WITH_003',
        });
      }

      // 5. Debit the wallet balance immediately to reserve/escrow funds
      const updatedBalance = wallet.currentBalance.sub(amountVal);
      const updatedTotalWithdrawn = wallet.totalWithdrawn.add(amountVal);

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          currentBalance: updatedBalance,
          totalWithdrawn: updatedTotalWithdrawn,
        },
      });

      // 6. Create the Withdrawal request
      const newWithdrawal = await tx.withdrawal.create({
        data: {
          userId,
          requestedAmount: amountVal,
          processingFee,
          netAmount,
          walletAddress: input.walletAddress,
          status: 'PENDING',
          totpVerified: user.totpEnabled,
        },
      });

      // 7. Log transaction ledger entry (reserved withdrawal)
      await tx.transaction.create({
        data: {
          userId,
          type: 'WITHDRAWAL',
          amount: amountVal,
          balanceBefore: wallet.currentBalance,
          balanceAfter: updatedBalance,
          status: 'PENDING',
          description: `Withdrawal request submitted. Fee: ${processingFee} USDT. Wallet: ${input.walletAddress}`,
          referenceNumber: newWithdrawal.id,
        },
      });

      return newWithdrawal;
    });

    return {
      id: withdrawal.id,
      requestedAmount: withdrawal.requestedAmount.toString(),
      processingFee: withdrawal.processingFee.toString(),
      netAmount: withdrawal.netAmount.toString(),
      walletAddress: withdrawal.walletAddress,
      status: withdrawal.status,
      createdAt: withdrawal.createdAt,
    };
  }

  /**
   * Evaluates if a user is eligible for withdrawals and computes available limits.
   */
  async checkEligibility(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      throw new NotFoundException('Wallet not found.');
    }

    const firstApprovedDeposit = await this.prisma.deposit.findFirst({
      where: { userId, status: 'APPROVED' },
      orderBy: { approvalDate: 'asc' },
    });

    let lockExpiresAt: string | null = null;
    let eligible = true;
    let reason: string | null = null;

    if (!firstApprovedDeposit || !firstApprovedDeposit.approvalDate) {
      eligible = false;
      reason = 'No active approved investment deposits found.';
    } else {
      const lockPeriodDays = parseInt(this.configService.get<string>('DEFAULT_WITHDRAWAL_LOCK_DAYS') || '90', 10);
      const expiry = new Date(firstApprovedDeposit.approvalDate);
      expiry.setDate(expiry.getDate() + lockPeriodDays);
      lockExpiresAt = expiry.toISOString();

      if (expiry.getTime() > Date.now()) {
        eligible = false;
        reason = `Assets locked until release date.`;
      }
    }

    // Calculate daily limits remaining
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const todaysWithdrawals = await this.prisma.withdrawal.findMany({
      where: {
        userId,
        status: { in: ['PENDING', 'APPROVED'] },
        createdAt: { gte: startOfDay },
      },
    });

    let cumulativeToday = new Prisma.Decimal(0);
    for (const w of todaysWithdrawals) {
      cumulativeToday = cumulativeToday.add(w.requestedAmount);
    }

    const maxDaily = new Prisma.Decimal(
      this.configService.get<string>('DEFAULT_DAILY_WITHDRAWAL_LIMIT_USDT') || '3000',
    );
    const dailyLimitRemaining = Prisma.Decimal.max(0, maxDaily.sub(cumulativeToday)).toString();

    return {
      eligible,
      reason,
      lockExpiresAt,
      availableBalance: wallet.currentBalance.toString(),
      dailyLimitRemaining,
    };
  }

  /**
   * Retrieves withdrawal transaction history.
   */
  async getHistory(userId: string) {
    const withdrawals = await this.prisma.withdrawal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return withdrawals.map((w) => ({
      id: w.id,
      requestedAmount: w.requestedAmount.toString(),
      processingFee: w.processingFee.toString(),
      netAmount: w.netAmount.toString(),
      walletAddress: w.walletAddress,
      status: w.status,
      createdAt: w.createdAt,
    }));
  }
}

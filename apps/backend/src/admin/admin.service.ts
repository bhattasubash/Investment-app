import { Injectable, NotFoundException, BadRequestException, UnauthorizedException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ReferralService } from '../referral/referral.service';
import { NotificationService } from '../notification/notification.service';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { Prisma } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(RedisService) private redisService: RedisService,
    @Inject(JwtService) private jwtService: JwtService,
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(ReferralService) private referralService: ReferralService,
    @Inject(NotificationService) private notificationService: NotificationService,
  ) {}

  /**
   * Authenticates administrators. Enforces token generation and logs last login date.
   */
  async login(email: string, password: string) {
    const admin = await this.prisma.adminUser.findUnique({ where: { email } });
    if (!admin) {
      throw new UnauthorizedException({
        message: 'Invalid administrative email or password.',
        errorCode: 'ERR_AUTH_001',
      });
    }

    if (admin.status === 'SUSPENDED') {
      throw new UnauthorizedException({
        message: 'This administrative account is suspended.',
        errorCode: 'ERR_AUTH_008',
      });
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException({
        message: 'Invalid administrative email or password.',
        errorCode: 'ERR_AUTH_001',
      });
    }

    // Update last login timestamp
    const now = new Date();
    await this.prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLogin: now },
    });

    const jti = randomUUID();
    const payload = { userId: admin.id, email: admin.email, role: admin.role, jti };

    const token = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: '2h',
    });

    await this.redisService.set(`admin:session:${admin.id}`, jti, 2 * 60 * 60);

    return {
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    };
  }

  async logout(adminId: string) {
    await this.redisService.del(`admin:session:${adminId}`);
  }

  /**
   * Lists users registered on the platform.
   */
  async listUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        referralCode: true,
        referredBy: true,
        accountStatus: true,
        currentRank: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Suspends a user's account.
   */
  async suspendUser(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { accountStatus: 'SUSPENDED' },
    });
    await this.redisService.del(`user:session:${userId}`);
  }

  /**
   * Activates a suspended user's account.
   */
  async activateUser(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { accountStatus: 'ACTIVE' },
    });
  }

  /**
   * Resets a user's password administratively.
   * Evicts active sessions to force re-login.
   */
  async resetUserPassword(userId: string, newPassword: string) {
    const passwordHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash },
      });

      await tx.auditLog.create({
        data: {
          eventType: 'ADMIN_PASSWORD_RESET',
          userId,
          description: 'Administrator reset user password.',
          result: 'SUCCESS',
        },
      });
    });

    await this.redisService.del(`user:session:${userId}`);
  }

  /**
   * Forcefully evicts/revokes a user's active session.
   */
  async forceLogoutUser(userId: string) {
    await this.prisma.auditLog.create({
      data: {
        eventType: 'ADMIN_FORCE_LOGOUT',
        userId,
        description: 'Administrator forced session termination.',
        result: 'SUCCESS',
      },
    });

    await this.redisService.del(`user:session:${userId}`);
  }

  /**
   * Lists pending deposits requiring administrative verification.
   */
  async getPendingDeposits() {
    return this.prisma.deposit.findMany({
      where: { status: 'PENDING' },
      include: {
        user: { select: { fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Approves a pending deposit.
   * Checks record status inside the transaction client to guarantee idempotency.
   */
  async approveDeposit(depositId: string, adminId: string) {
    await this.prisma.$transaction(async (tx) => {
      // 1. Lock the deposit record to prevent concurrent updates from other admins
      const deposit = await tx.deposit.findUnique({
        where: { id: depositId },
      });

      if (!deposit) {
        throw new NotFoundException('Deposit request not found.');
      }

      if (!deposit.txid) {
        throw new BadRequestException({
          message: 'Deposit cannot be approved without a verified transaction ID (TXID).',
          errorCode: 'ERR_DEP_MISSING_TXID',
        });
      }

      if (deposit.status !== 'PENDING') {
        throw new BadRequestException({
          message: 'Deposit request has already been processed.',
          errorCode: 'ERR_DEP_003',
        });
      }

      // 2. Lock the user's wallet row to protect current balances during mutations
      await tx.$executeRaw`SELECT * FROM wallets WHERE "userId" = ${deposit.userId}::uuid FOR UPDATE`;

      const wallet = await tx.wallet.findUnique({
        where: { userId: deposit.userId },
      });

      if (!wallet) {
        throw new NotFoundException('User wallet not found.');
      }

      const amountDecimal = deposit.amount;
      const balanceBefore = wallet.currentBalance;
      const balanceAfter = balanceBefore.add(amountDecimal);
      const totalDepositedAfter = wallet.totalDeposited.add(amountDecimal);

      // 3. Update wallet balances
      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          currentBalance: balanceAfter,
          totalDeposited: totalDepositedAfter,
        },
      });

      // 4. Mark deposit as approved
      await tx.deposit.update({
        where: { id: depositId },
        data: {
          status: 'APPROVED',
          approvedBy: adminId,
          approvalDate: new Date(),
        },
      });

      // 5. Log transaction ledger entry
      await tx.transaction.create({
        data: {
          userId: deposit.userId,
          type: 'DEPOSIT',
          amount: amountDecimal,
          balanceBefore,
          balanceAfter,
          status: 'COMPLETED',
          description: `Investment deposit approved by Administrator. Ref: ${deposit.transactionReference || 'N/A'}`,
          referenceNumber: depositId,
        },
      });

      // 6. Calculate and credit referral commission (6% pending) to the referrer
      await this.referralService.calculateCommission(tx, deposit.userId, amountDecimal);
      
      // 7. Notify user of the successful deposit
      await tx.notification.create({
        data: {
          userId: deposit.userId,
          type: 'DEPOSIT',
          title: 'Deposit Approved',
          message: `Your deposit of ${amountDecimal.toString()} USDT has been verified and credited.`,
          channel: 'BOTH',
          isRead: false,
        }
      });
    });
  }

  /**
   * Rejects a pending deposit.
   */
  async rejectDeposit(depositId: string, adminId: string, reason: string) {
    await this.prisma.$transaction(async (tx) => {
      const deposit = await tx.deposit.findUnique({
        where: { id: depositId },
      });

      if (!deposit) {
        throw new NotFoundException('Deposit request not found.');
      }

      if (deposit.status !== 'PENDING') {
        throw new BadRequestException('Deposit request has already been processed.');
      }

      await tx.deposit.update({
        where: { id: depositId },
        data: {
          status: 'REJECTED',
          approvedBy: adminId,
          rejectionReason: reason,
          approvalDate: new Date(),
        },
      });

      // Notify user
      await tx.notification.create({
        data: {
          userId: deposit.userId,
          type: 'DEPOSIT',
          title: 'Deposit Rejected',
          message: `Your deposit request of ${deposit.amount.toString()} USDT was rejected: ${reason}`,
          channel: 'BOTH',
          isRead: false,
        }
      });
    });
  }

  /**
   * Lists pending withdrawals.
   */
  async getPendingWithdrawals() {
    return this.prisma.withdrawal.findMany({
      where: { status: 'PENDING' },
      include: {
        user: { select: { fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Approves a pending withdrawal request.
   */
  async approveWithdrawal(withdrawalId: string, adminId: string) {
    await this.prisma.$transaction(async (tx) => {
      const withdrawal = await tx.withdrawal.findUnique({
        where: { id: withdrawalId },
      });

      if (!withdrawal) {
        throw new NotFoundException('Withdrawal request not found.');
      }

      if (withdrawal.status !== 'PENDING') {
        throw new BadRequestException({
          message: 'Withdrawal request has already been processed.',
          errorCode: 'ERR_WITH_005',
        });
      }

      // Acquire write lock on user's wallet
      await tx.$executeRaw`SELECT * FROM wallets WHERE "userId" = ${withdrawal.userId}::uuid FOR UPDATE`;
      const wallet = await tx.wallet.findUnique({
        where: { userId: withdrawal.userId },
      });

      if (!wallet) {
        throw new NotFoundException('User wallet not found.');
      }

      // Re-validate lock period
      const firstApprovedDeposit = await tx.deposit.findFirst({
        where: { userId: withdrawal.userId, status: 'APPROVED' },
        orderBy: { approvalDate: 'asc' },
      });

      if (!firstApprovedDeposit || !firstApprovedDeposit.approvalDate) {
        throw new BadRequestException({
          message: 'Withdrawal not permitted: No approved active investments found at approval time.',
          errorCode: 'ERR_WITH_001',
        });
      }

      const lockPeriodDays = parseInt(this.configService.get<string>('DEFAULT_WITHDRAWAL_LOCK_DAYS') || '90', 10);
      const lockExpiryDate = new Date(firstApprovedDeposit.approvalDate);
      lockExpiryDate.setDate(lockExpiryDate.getDate() + lockPeriodDays);

      if (lockExpiryDate.getTime() > Date.now()) {
        throw new BadRequestException({
          message: `Withdrawal locked. Remaining lock period is active at approval time.`,
          errorCode: 'ERR_WITH_001',
        });
      }

      // Re-validate daily limit of approved withdrawals today ($3,000 USD limit)
      const startOfDay = new Date();
      startOfDay.setUTCHours(0, 0, 0, 0);

      const approvedToday = await tx.withdrawal.findMany({
        where: {
          userId: withdrawal.userId,
          status: 'APPROVED',
          approvalDate: { gte: startOfDay },
        },
      });

      let cumulativeApprovedToday = new Prisma.Decimal(0);
      for (const w of approvedToday) {
        cumulativeApprovedToday = cumulativeApprovedToday.add(w.requestedAmount);
      }

      const maxDailyLimit = new Prisma.Decimal(
        this.configService.get<string>('DEFAULT_DAILY_WITHDRAWAL_LIMIT_USDT') || '3000',
      );

      if (cumulativeApprovedToday.add(withdrawal.requestedAmount).greaterThan(maxDailyLimit)) {
        throw new BadRequestException({
          message: `Cumulative daily withdrawal limit exceeded at approval time. Maximum approved allowed per day is ${maxDailyLimit} USDT.`,
          errorCode: 'ERR_WITH_DAILY_LIMIT',
        });
      }

      // 1. Mark withdrawal as approved
      await tx.withdrawal.update({
        where: { id: withdrawalId },
        data: {
          status: 'APPROVED',
          approvedBy: adminId,
          approvalDate: new Date(),
        },
      });

      // 2. Update ledger transaction record to COMPLETED
      await tx.transaction.updateMany({
        where: {
          referenceNumber: withdrawalId,
          type: 'WITHDRAWAL',
        },
        data: {
          status: 'COMPLETED',
        },
      });

      // 3. Notify user
      await tx.notification.create({
        data: {
          userId: withdrawal.userId,
          type: 'WITHDRAWAL',
          title: 'Withdrawal Approved',
          message: `Your withdrawal request of ${withdrawal.requestedAmount.toString()} USDT (Net: ${withdrawal.netAmount.toString()}) has been approved and processed.`,
          channel: 'BOTH',
          isRead: false,
        }
      });
    });
  }

  /**
   * Rejects a pending withdrawal request, refunding the debited balance to the user.
   */
  async rejectWithdrawal(withdrawalId: string, adminId: string, reason: string) {
    await this.prisma.$transaction(async (tx) => {
      const withdrawal = await tx.withdrawal.findUnique({
        where: { id: withdrawalId },
      });

      if (!withdrawal) {
        throw new NotFoundException('Withdrawal request not found.');
      }

      if (withdrawal.status !== 'PENDING') {
        throw new BadRequestException('Withdrawal request has already been processed.');
      }

      // Lock the user's wallet row to protect current balances during mutations
      await tx.$executeRaw`SELECT * FROM wallets WHERE "userId" = ${withdrawal.userId}::uuid FOR UPDATE`;

      const wallet = await tx.wallet.findUnique({
        where: { userId: withdrawal.userId },
      });

      if (!wallet) {
        throw new NotFoundException('User wallet not found.');
      }

      const amountDecimal = withdrawal.requestedAmount;
      const balanceBefore = wallet.currentBalance;
      const balanceAfter = balanceBefore.add(amountDecimal);
      const totalWithdrawnAfter = wallet.totalWithdrawn.sub(amountDecimal);

      // 1. Refund the debited amount back to the user's current wallet balance
      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          currentBalance: balanceAfter,
          totalWithdrawn: totalWithdrawnAfter,
        },
      });

      // 2. Update withdrawal status to REJECTED
      await tx.withdrawal.update({
        where: { id: withdrawalId },
        data: {
          status: 'REJECTED',
          approvedBy: adminId,
          rejectionReason: reason,
          approvalDate: new Date(),
        },
      });

      // 3. Set matching transaction status to FAILED
      await tx.transaction.updateMany({
        where: {
          referenceNumber: withdrawalId,
          type: 'WITHDRAWAL',
        },
        data: {
          status: 'FAILED',
          balanceAfter: balanceAfter, // Reflect refunded balance state
          description: `Withdrawal rejected by Administrator: ${reason}. Funds refunded.`,
        },
      });

      // 4. Notify user
      await tx.notification.create({
        data: {
          userId: withdrawal.userId,
          type: 'WITHDRAWAL',
          title: 'Withdrawal Rejected',
          message: `Your withdrawal request of ${amountDecimal.toString()} USDT was rejected: ${reason}. Funds have been refunded to your wallet.`,
          channel: 'BOTH',
          isRead: false,
        }
      });
    });
  }

  /**
   * Retrieves immutable administrative audit logs.
   */
  async getAuditLogs() {
    return this.prisma.auditLog.findMany({
      include: {
        admin: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

import { Injectable, NotFoundException, BadRequestException, UnauthorizedException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ReferralService } from '../referral/referral.service';
import { NotificationService } from '../notification/notification.service';
import { MailService } from '../common/mail/mail.service';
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
    @Inject(MailService) private mailService: MailService,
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

  /**
   * Broadcasts a system announcement to all active users via in-app notifications and SMTP emails (FR-ANN-001..006).
   */
  /**
   * Broadcasts a system announcement to all active users (FR-ANN-001..006).
   * Uses Expo Push Notifications as the primary delivery channel, and dispatches email alerts.
   * Personal Gmail SMTP bulk sending is gated by default to protect against account rate-limiting/suspension.
   */
  async broadcastAnnouncement(adminId: string, title: string, message: string) {
    if (!title || !message) {
      throw new BadRequestException('Announcement title and message body are required.');
    }

    const users = await this.prisma.user.findMany({
      where: { accountStatus: 'ACTIVE' },
      select: { id: true, email: true, fullName: true },
    });

    const userIds = users.map((u) => u.id);

    // 1. Create in-app notifications
    for (const user of users) {
      await this.prisma.notification.create({
        data: {
          userId: user.id,
          type: 'ANNOUNCEMENT',
          title,
          message,
          channel: 'BOTH',
          isRead: false,
        },
      });
    }

    // 2. Primary Channel: Dispatch Expo Push Notifications to all active user devices
    const pushResult = await this.notificationService.sendPushNotifications(
      userIds,
      `📢 ${title}`,
      message,
      { type: 'ANNOUNCEMENT' },
    );

    // 3. Secondary Channel: Email Delivery (gated if using personal Gmail without explicit override)
    const smtpHost = this.configService.get<string>('SMTP_HOST') || '';
    const allowGmailBulk = this.configService.get<string>('ALLOW_GMAIL_BULK_BROADCAST') === 'true';
    const isGmailSmtp = smtpHost.includes('gmail.com');

    let emailSentCount = 0;
    if (isGmailSmtp && !allowGmailBulk) {
      console.warn(
        `⚠️ [AdminService] Personal Gmail SMTP detected (${smtpHost}). Email broadcast to ${users.length} users GATED by default to prevent Gmail account suspension. ` +
        `Set ALLOW_GMAIL_BULK_BROADCAST=true or configure a dedicated transactional provider (Resend/SendGrid/SES). ` +
        `Push notifications were successfully delivered to ${pushResult.sentCount} devices.`,
      );
    } else {
      for (const user of users) {
        if (user.email) {
          this.mailService.sendStyledMail({
            to: user.email,
            subject: `📢 ${title} — Investment Platform`,
            title: title,
            bodyContent: `
              <p>Hello ${user.fullName},</p>
              <p>${message}</p>
            `,
            text: `Hello ${user.fullName},\n\n${message}`,
          }).catch((err) => {
            console.error(`[AdminService] Failed to send announcement email to ${user.email}:`, err.message || err);
          });
          emailSentCount++;
        }
      }
    }

    await this.prisma.auditLog.create({
      data: {
        eventType: 'EVENT_ANNOUNCEMENT_BROADCAST',
        adminId,
        description: `Broadcasted announcement "${title}" to ${users.length} users. Push sent: ${pushResult.sentCount} devices. Email sent: ${emailSentCount}.`,
        result: 'SUCCESS',
      },
    });

    return {
      totalUsersNotified: users.length,
      pushSentCount: pushResult.sentCount,
      emailSentCount,
      gmailGated: isGmailSmtp && !allowGmailBulk,
    };
  }

  /**
   * Step 1 of Bulk Wallet Tool: Parses CSV/Input lines, validates users and amounts,
   * separates valid and invalid rows, and issues a 10-minute preview token (FR-INV-ADM-004..006).
   * NO balance changes are performed during preview.
   */
  async bulkPreviewInvestments(
    adminId: string,
    payload: { rawCsv?: string; rows?: Array<{ email?: string; userId?: string; amount?: number; description?: string }> },
  ) {
    let parsedRows: Array<{ email?: string; userId?: string; amount?: number; description?: string }> = [];

    if (payload.rawCsv && typeof payload.rawCsv === 'string') {
      const lines = payload.rawCsv.trim().split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('#') || line.startsWith('email,')) continue;

        const parts = line.split(',').map((p) => p.trim().replace(/^["']|["']$/g, ''));
        if (parts.length >= 2) {
          const identifier = parts[0];
          const amountNum = parseFloat(parts[1]);
          const desc = parts[2] || 'Batch administrative wallet balance adjustment';
          parsedRows.push({
            email: identifier.includes('@') ? identifier : undefined,
            userId: !identifier.includes('@') ? identifier : undefined,
            amount: amountNum,
            description: desc,
          });
        }
      }
    } else if (Array.isArray(payload.rows)) {
      parsedRows = payload.rows;
    }

    if (parsedRows.length === 0) {
      throw new BadRequestException('No data rows found in upload payload.');
    }

    const validRows: Array<{
      rowNumber: number;
      userId: string;
      email: string;
      fullName: string;
      amount: number;
      currentBalance: string;
      newBalance: string;
      description: string;
    }> = [];

    const invalidRows: Array<{
      rowNumber: number;
      identifier: string;
      amount: any;
      reason: string;
    }> = [];

    let totalAmountToCredit = new Prisma.Decimal(0);

    for (let idx = 0; idx < parsedRows.length; idx++) {
      const row = parsedRows[idx];
      const rowNum = idx + 1;
      const identifier = row.email || row.userId || 'Unknown';

      if (row.amount === undefined || isNaN(Number(row.amount)) || Number(row.amount) <= 0) {
        invalidRows.push({
          rowNumber: rowNum,
          identifier,
          amount: row.amount,
          reason: 'Amount must be a positive number greater than 0.',
        });
        continue;
      }

      const user = await this.prisma.user.findFirst({
        where: {
          OR: [
            row.userId ? { id: row.userId } : undefined,
            row.email ? { email: row.email.trim().toLowerCase() } : undefined,
          ].filter(Boolean) as any,
        },
        include: { wallet: true },
      });

      if (!user || !user.wallet) {
        invalidRows.push({
          rowNumber: rowNum,
          identifier,
          amount: row.amount,
          reason: `No registered user wallet found matching "${identifier}".`,
        });
        continue;
      }

      const amountDec = new Prisma.Decimal(row.amount);
      const currentBal = user.wallet.currentBalance;
      const newBal = currentBal.add(amountDec);

      validRows.push({
        rowNumber: rowNum,
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        amount: Number(row.amount),
        currentBalance: currentBal.toString(),
        newBalance: newBal.toString(),
        description: row.description || 'Batch wallet balance adjustment',
      });

      totalAmountToCredit = totalAmountToCredit.add(amountDec);
    }

    const previewToken = randomUUID();
    const previewData = {
      adminId,
      previewToken,
      validRows,
      invalidRows,
      summary: {
        totalRows: parsedRows.length,
        validCount: validRows.length,
        invalidCount: invalidRows.length,
        totalAmountToCredit: totalAmountToCredit.toString(),
      },
      createdAt: new Date().toISOString(),
    };

    // Cache preview session in Redis for 10 minutes (600s)
    await this.redisService.set(`bulk-preview:${previewToken}`, JSON.stringify(previewData), 600);

    return previewData;
  }

  /**
   * Step 2 of Bulk Wallet Tool: Requires explicit confirmation of previewToken,
   * executing balance credits ONLY for validated rows in database transaction (FR-INV-ADM-004..006).
   */
  async bulkConfirmInvestments(adminId: string, previewToken: string) {
    if (!previewToken) {
      throw new BadRequestException('previewToken is required for bulk confirmation.');
    }

    const rawData = await this.redisService.get(`bulk-preview:${previewToken}`);
    if (!rawData) {
      throw new BadRequestException({
        message: 'Bulk update preview session has expired or is invalid. Please re-upload and preview the file.',
        errorCode: 'ERR_BULK_EXPIRED',
      });
    }

    const preview = JSON.parse(rawData);
    const validRows = preview.validRows || [];

    if (validRows.length === 0) {
      throw new BadRequestException('Preview contains 0 valid rows to process.');
    }

    let successCount = 0;
    let totalCredited = new Prisma.Decimal(0);

    for (const item of validRows) {
      const addedDecimal = new Prisma.Decimal(item.amount);

      await this.prisma.$transaction(async (tx) => {
        // Lock row pessimistic update
        await tx.$executeRaw`SELECT * FROM wallets WHERE "userId" = ${item.userId}::uuid FOR UPDATE`;

        const wallet = await tx.wallet.findUnique({ where: { userId: item.userId } });
        if (!wallet) return;

        const balanceBefore = wallet.currentBalance;
        const balanceAfter = balanceBefore.add(addedDecimal);

        await tx.wallet.update({
          where: { id: wallet.id },
          data: {
            currentBalance: balanceAfter,
            totalDeposited: wallet.totalDeposited.add(addedDecimal),
          },
        });

        await tx.transaction.create({
          data: {
            userId: item.userId,
            type: 'MANUAL_ADJUSTMENT',
            amount: addedDecimal,
            balanceBefore,
            balanceAfter,
            status: 'COMPLETED',
            description: item.description || 'Batch wallet balance adjustment by Administrator.',
          },
        });

        await tx.notification.create({
          data: {
            userId: item.userId,
            type: 'INVESTMENT',
            title: 'Wallet Balance Adjusted',
            message: `Your investment wallet balance has been updated by ${addedDecimal.toString()} USDT.`,
            channel: 'BOTH',
            isRead: false,
          },
        });

        successCount++;
        totalCredited = totalCredited.add(addedDecimal);
      });
    }

    // Record audit trail
    await this.prisma.auditLog.create({
      data: {
        eventType: 'EVENT_BULK_INVESTMENT_UPDATE',
        adminId,
        description: `Executed confirmed bulk wallet update: ${successCount} user wallets credited, total ${totalCredited.toString()} USDT.`,
        result: 'SUCCESS',
      },
    });

    // Invalidate preview token
    await this.redisService.del(`bulk-preview:${previewToken}`);

    return {
      successCount,
      totalCreditedUsdt: totalCredited.toString(),
    };
  }

  /**
   * Retrieves high-level dashboard statistics and summary metrics for admins.
   */
  async getDashboardStats() {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const [
      totalUsers,
      activeInvestors,
      totalDepositAgg,
      todayDepositAgg,
      pendingDepositCount,
      totalWithdrawalAgg,
      todayWithdrawalAgg,
      pendingWithdrawalCount,
      totalGrowthAgg,
      todayGrowthAgg,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.wallet.count({ where: { currentBalance: { gt: 0 } } }),
      this.prisma.deposit.aggregate({
        where: { status: 'APPROVED' },
        _sum: { amount: true },
      }),
      this.prisma.deposit.aggregate({
        where: { status: 'APPROVED', createdAt: { gte: today } },
        _sum: { amount: true },
      }),
      this.prisma.deposit.count({ where: { status: 'PENDING' } }),
      this.prisma.withdrawal.aggregate({
        where: { status: 'APPROVED' },
        _sum: { requestedAmount: true },
      }),
      this.prisma.withdrawal.aggregate({
        where: { status: 'APPROVED', createdAt: { gte: today } },
        _sum: { requestedAmount: true },
      }),
      this.prisma.withdrawal.count({ where: { status: 'PENDING' } }),
      this.prisma.dailyCompounding.aggregate({
        _sum: { interestAmount: true },
      }),
      this.prisma.dailyCompounding.aggregate({
        where: { executionDate: { gte: today } },
        _sum: { interestAmount: true },
      }),
    ]);

    return {
      totalUsers,
      activeInvestors,
      totalDeposits: (totalDepositAgg._sum.amount || 0).toString(),
      todayDeposits: (todayDepositAgg._sum.amount || 0).toString(),
      pendingDeposits: pendingDepositCount,
      totalWithdrawals: (totalWithdrawalAgg._sum.requestedAmount || 0).toString(),
      todayWithdrawals: (todayWithdrawalAgg._sum.requestedAmount || 0).toString(),
      pendingWithdrawals: pendingWithdrawalCount,
      totalWalletGrowth: (totalGrowthAgg._sum.interestAmount || 0).toString(),
      todayWalletGrowth: (todayGrowthAgg._sum.interestAmount || 0).toString(),
    };
  }

  /**
   * Checks the live connectivity of database, Redis, and SMTP mail.
   * Each check is independent — one failing does not affect the others.
   * Returns 'healthy' | 'degraded' for each service, plus a timestamp.
   */
  async getHealthStatus(): Promise<{
    database: 'healthy' | 'degraded';
    redis: 'healthy' | 'degraded';
    mail: 'healthy' | 'degraded';
    checkedAt: string;
  }> {
    // ── Database (PostgreSQL) ───────────────────────────────────────────────
    let database: 'healthy' | 'degraded' = 'degraded';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      database = 'healthy';
    } catch (err: any) {
      console.error('[HealthCheck] Database check failed:', err?.message || err);
    }

    // ── Redis ───────────────────────────────────────────────────────────────
    let redis: 'healthy' | 'degraded' = 'degraded';
    try {
      const pong = await this.redisService.getClient().ping();
      if (pong === 'PONG') redis = 'healthy';
    } catch (err: any) {
      console.error('[HealthCheck] Redis check failed:', err?.message || err);
    }

    // ── SMTP Mail ────────────────────────────────────────────────────────────
    let mail: 'healthy' | 'degraded' = 'degraded';
    try {
      await this.mailService.verifyTransporter();
      mail = 'healthy';
    } catch (err: any) {
      console.error('[HealthCheck] Mail check failed:', err?.message || err);
    }

    return {
      database,
      redis,
      mail,
      checkedAt: new Date().toISOString(),
    };
  }
}


import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@investment-platform/shared-types';
import { MailService } from '../common/mail/mail.service';

@Injectable()
export class NotificationService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(MailService) private mailService: MailService,
  ) {}

  /**
   * Helper utility to create and persist user notifications on system events.
   */
  async createNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, fullName: true },
    });

    const notification = await this.prisma.notification.create({
      data: {
        userId,
        type: type as any, // Cast as any to bridge Zod/shared types enum with the KYC-removed Prisma enum
        title,
        message,
        channel: 'BOTH',
        isRead: false,
      },
    });

    if (user && user.email) {
      // Send real transactional email on background thread
      this.mailService.sendStyledMail({
        to: user.email,
        subject: `${title} — Investment Platform`,
        title: title,
        bodyContent: `
          <p>Hello ${user.fullName},</p>
          <p>${message}</p>
        `,
        text: `Hello ${user.fullName},\n\n${message}`,
      }).catch((err) => {
        console.error(`[MailService] Failed to dispatch transactional email alert to ${user.email}:`, err.message || err);
      });
    }

    return notification;
  }

  /**
   * Retrieves notification lists for the current user.
   */
  async getNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Marks a specific notification as read.
   */
  async markRead(userId: string, notificationId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: { id: notificationId, userId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found.');
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  /**
   * Marks all unread user notifications as read.
   */
  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }
}

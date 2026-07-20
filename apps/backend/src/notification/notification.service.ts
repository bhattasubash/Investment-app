import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@investment-platform/shared-types';

@Injectable()
export class NotificationService {
  constructor(@Inject(PrismaService) private prisma: PrismaService) {}

  /**
   * Helper utility to create and persist user notifications on system events.
   */
  async createNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
  ) {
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

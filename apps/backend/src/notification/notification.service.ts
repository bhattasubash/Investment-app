import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@investment-platform/shared-types';
import { MailService } from '../common/mail/mail.service';
import Expo, { ExpoPushMessage, ExpoPushTicket } from 'expo-server-sdk';

@Injectable()
export class NotificationService {
  private expo: Expo;

  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(MailService) private mailService: MailService,
  ) {
    this.expo = new Expo();
  }

  /**
   * Registers or updates a user device push token for Expo push notifications.
   */
  async registerDeviceToken(userId: string, token: string, deviceType?: string) {
    if (!token || !token.trim()) {
      throw new BadRequestException('Push token is required.');
    }

    const cleanToken = token.trim();

    if (!Expo.isExpoPushToken(cleanToken)) {
      console.warn(`⚠️ [NotificationService] Token "${cleanToken}" is not a valid Expo push token format.`);
    }

    return this.prisma.deviceToken.upsert({
      where: { token: cleanToken },
      update: {
        userId,
        deviceType: deviceType || 'unknown',
        updatedAt: new Date(),
      },
      create: {
        userId,
        token: cleanToken,
        deviceType: deviceType || 'unknown',
      },
    });
  }

  /**
   * Unregisters/removes a device push token (e.g. on logout or token expiration).
   */
  async removeDeviceToken(token: string) {
    if (!token) return;
    try {
      await this.prisma.deviceToken.deleteMany({
        where: { token: token.trim() },
      });
    } catch (err) {
      // Ignore if already deleted
    }
  }

  /**
   * Dispatches push notifications to one or more user IDs via Expo Push Notification service.
   * Handles invalid/expired tokens gracefully by removing them without interrupting callers.
   */
  async sendPushNotifications(
    userIds: string[],
    title: string,
    body: string,
    data?: Record<string, any>,
  ) {
    if (!userIds || userIds.length === 0) return { sentCount: 0, ticketCount: 0 };

    // Fetch active device tokens for the specified target users
    const deviceTokens = await this.prisma.deviceToken.findMany({
      where: { userId: { in: userIds } },
      select: { token: true, userId: true },
    });

    if (deviceTokens.length === 0) {
      console.log(`[PushNotification] No registered device tokens found for target users (${userIds.length} users).`);
      return { sentCount: 0, ticketCount: 0 };
    }

    const messages: ExpoPushMessage[] = [];
    const tokenToUserIdMap = new Map<string, string>();

    for (const dt of deviceTokens) {
      if (!Expo.isExpoPushToken(dt.token)) {
        console.warn(`[PushNotification] Skipping invalid push token for user ${dt.userId}: ${dt.token}`);
        continue;
      }
      tokenToUserIdMap.set(dt.token, dt.userId);
      messages.push({
        to: dt.token,
        sound: 'default',
        title: title,
        body: body,
        data: data || {},
      });
    }

    if (messages.length === 0) return { sentCount: 0, ticketCount: 0 };

    const chunks = this.expo.chunkPushNotifications(messages);
    const tickets: ExpoPushTicket[] = [];
    const tokensToRemove: string[] = [];

    for (const chunk of chunks) {
      try {
        const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);

        // Inspect tickets for invalid/expired tokens (DeviceNotRegistered)
        ticketChunk.forEach((ticket, idx) => {
          if (ticket.status === 'error') {
            const targetToken = (chunk[idx].to as string);
            console.error(`[PushNotification] Error sending push to ${targetToken}: ${ticket.message}`);
            if (ticket.details && ticket.details.error === 'DeviceNotRegistered') {
              console.log(`[PushNotification] Token ${targetToken} is no longer registered. Queueing for removal.`);
              tokensToRemove.push(targetToken);
            }
          } else {
            console.log(`[PushNotification] Expo push accepted! ticketId=${ticket.id} recipientToken=${chunk[idx].to}`);
          }
        });
      } catch (error: any) {
        console.error('[PushNotification] Exception while sending push notification chunk:', error?.message || error);
      }
    }

    // Gracefully clean up unregistered tokens in background
    if (tokensToRemove.length > 0) {
      this.prisma.deviceToken.deleteMany({
        where: { token: { in: tokensToRemove } },
      }).catch((err) => console.error('[PushNotification] Failed to remove expired push tokens:', err));
    }

    return {
      sentCount: messages.length,
      ticketCount: tickets.length,
      tickets,
    };
  }

  /**
   * Helper utility to create and persist user notifications on system events,
   * automatically dispatching both email and Expo push notifications.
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
        type: type as any,
        title,
        message,
        channel: 'BOTH',
        isRead: false,
      },
    });

    // 1. Dispatch Expo Push Notification asynchronously
    this.sendPushNotifications([userId], title, message, { notificationId: notification.id, type })
      .catch((err) => console.error(`[PushNotification] Background push failure for user ${userId}:`, err.message || err));

    // 2. Dispatch Transactional Email asynchronously
    if (user && user.email) {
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

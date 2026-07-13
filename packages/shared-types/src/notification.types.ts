export type NotificationType = 'ACCOUNT' | 'KYC' | 'DEPOSIT' | 'WITHDRAWAL' | 'REFERRAL' | 'INVESTMENT' | 'SECURITY' | 'ANNOUNCEMENT' | 'SYSTEM';
export type DeliveryChannel = 'PUSH' | 'EMAIL' | 'BOTH';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  channel: DeliveryChannel;
  isRead: boolean;
  createdAt: string;
}

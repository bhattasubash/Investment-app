export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'MODERATOR';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: 'ACTIVE' | 'SUSPENDED';
  lastLogin: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  eventType: string;
  userId: string | null;
  adminId: string | null;
  description: string;
  ipAddress: string | null;
  deviceInfo: string | null;
  result: 'SUCCESS' | 'FAILURE';
  remarks: string | null;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  verifiedUsers: number;
  activeInvestors: number;
  todayDeposits: string;
  todayWithdrawals: string;
  pendingKyc: number;
  pendingDeposits: number;
  pendingWithdrawals: number;
  todayWalletGrowth: string;
}

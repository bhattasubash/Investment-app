export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  referralCode: string;
  referredBy: string | null;
  accountStatus: AccountStatus;
  currentRank: number;
  totpEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type UserRole = 'USER' | 'ADMIN';

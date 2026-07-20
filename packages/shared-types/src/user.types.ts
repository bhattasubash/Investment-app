export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  referralCode: string;
  referredBy: string | null;
  accountStatus: AccountStatus;
  currentRank: number;
  kycStatus: KycStatus;
  totpEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type KycStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'RESUBMITTED';
export type UserRole = 'USER' | 'ADMIN';

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'COMPOUNDING' | 'REFERRAL_SETTLEMENT' | 'MANUAL_ADJUSTMENT';
export type TransactionStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED' | 'FAILED';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: string;
  balanceBefore: string;
  balanceAfter: string;
  status: TransactionStatus;
  description: string | null;
  referenceNumber: string | null;
  createdAt: string;
}

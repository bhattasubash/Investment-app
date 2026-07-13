export type WithdrawalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Withdrawal {
  id: string;
  userId: string;
  requestedAmount: string;
  processingFee: string;
  netAmount: string;
  walletAddress: string;
  status: WithdrawalStatus;
  approvedBy: string | null;
  approvalDate: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface WithdrawalEligibility {
  eligible: boolean;
  reason: string | null;
  lockExpiresAt: string | null;
  availableBalance: string;
  dailyLimitRemaining: string;
}

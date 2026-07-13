export interface Wallet {
  id: string;
  userId: string;
  currentBalance: string; // Decimal string, never float
  totalDeposited: string;
  totalWithdrawn: string;
  totalReferralEarned: string;
  pendingReferral: string;
  lastCompoundDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WalletSummary {
  currentBalance: string;
  totalDeposited: string;
  todaysGrowth: string;
  totalCompoundedGrowth: string;
  pendingReferralEarnings: string;
  totalCreditedReferralEarnings: string;
  availableWithdrawalBalance: string;
}

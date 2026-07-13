export type ReferralStatus = 'PENDING' | 'SETTLED';

export interface Referral {
  id: string;
  referrerUserId: string;
  referredUserId: string;
  investmentAmount: string;
  commissionAmount: string;
  status: ReferralStatus;
  settlementDate: string | null;
  createdAt: string;
}

export interface ReferralSummary {
  referralCode: string;
  referralLink: string;
  totalInvited: number;
  verifiedUsers: number;
  activeInvestors: number;
  pendingEarnings: string;
  totalCreditedEarnings: string;
  nextSettlementDate: string;
}

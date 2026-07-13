export type DepositStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Deposit {
  id: string;
  userId: string;
  amount: string;
  transactionReference: string | null;
  proofUrl: string | null;
  status: DepositStatus;
  approvedBy: string | null;
  approvalDate: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

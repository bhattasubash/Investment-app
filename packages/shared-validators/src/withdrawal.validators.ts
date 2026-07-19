import { z } from 'zod';

export const createWithdrawalSchema = z.object({
  amount: z.string().regex(/^\d+(\.\d{1,8})?$/, 'Invalid amount format'),
  walletAddress: z.string()
    .length(34, 'TRC20 address must be exactly 34 characters')
    .regex(/^T[1-9A-HJ-NP-Za-km-z]{33}$/, 'Invalid TRC20 address format (must start with T and use base58 alphanumeric characters)'),
});

export type CreateWithdrawalInput = z.infer<typeof createWithdrawalSchema>;

import { z } from 'zod';

export const createWithdrawalSchema = z.object({
  amount: z.string().regex(/^\d+(\.\d{1,8})?$/, 'Invalid amount format'),
  walletAddress: z.string().min(10, 'Invalid wallet address'),
});

export type CreateWithdrawalInput = z.infer<typeof createWithdrawalSchema>;

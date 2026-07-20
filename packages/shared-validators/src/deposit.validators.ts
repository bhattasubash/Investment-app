import { z } from 'zod';

export const createDepositSchema = z.object({
  amount: z.string().regex(/^\d+(\.\d{1,8})?$/, 'Invalid amount format'),
  txid: z.string().regex(/^[a-fA-F0-9]{64}$/, 'Transaction ID must be a valid 64-character hexadecimal string'),
  transactionReference: z.string().optional(),
});

export type CreateDepositInput = z.infer<typeof createDepositSchema>;

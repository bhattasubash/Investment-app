import { z } from 'zod';

export const createDepositSchema = z.object({
  amount: z.string().regex(/^\d+(\.\d{1,8})?$/, 'Invalid amount format'),
  transactionReference: z.string().optional(),
});

export type CreateDepositInput = z.infer<typeof createDepositSchema>;

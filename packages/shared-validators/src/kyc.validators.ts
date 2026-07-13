import { z } from 'zod';

export const kycPersonalInfoSchema = z.object({
  fullName: z.string().min(2).max(100),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().optional(),
  nationality: z.string().min(1, 'Nationality is required'),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
  country: z.string().min(1, 'Country is required'),
});

export const kycDocumentSchema = z.object({
  documentType: z.enum(['PASSPORT', 'NATIONAL_ID', 'DRIVING_LICENSE']),
});

export type KycPersonalInfoInput = z.infer<typeof kycPersonalInfoSchema>;
export type KycDocumentInput = z.infer<typeof kycDocumentSchema>;

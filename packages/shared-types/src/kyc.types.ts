export type KycStatus = 'NOT_STARTED' | 'PENDING' | 'APPROVED' | 'REJECTED';

export type KycDocumentType = 'PASSPORT' | 'NATIONAL_ID' | 'DRIVING_LICENSE';

export interface KycSubmission {
  id: string;
  userId: string;
  status: KycStatus;
  documentType: KycDocumentType | null;
  documentUrl: string | null;
  selfieUrl: string | null;
  reviewedBy: string | null;
  rejectionReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface KycPersonalInfo {
  fullName: string;
  dateOfBirth: string;
  gender: string | null;
  nationality: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

/**
 * System Settings Configuration
 * Loads business rules dynamically from environment variables,
 * preventing hardcoded values in UI components.
 */
export const SYSTEM_CONFIG = {
  minInvestment: process.env.NEXT_PUBLIC_MIN_INVESTMENT_USDT || '100',
  withdrawalLockDays: process.env.NEXT_PUBLIC_WITHDRAWAL_LOCK_DAYS || '60',
  withdrawalFeePercent: process.env.NEXT_PUBLIC_WITHDRAWAL_FEE_PERCENT || '12',
  dailyWithdrawalLimit: process.env.NEXT_PUBLIC_DAILY_WITHDRAWAL_LIMIT_USDT || '3000',
  referralCommissionPercent: process.env.NEXT_PUBLIC_REFERRAL_COMMISSION_PERCENT || '6',
  withdrawalProcessingHours: process.env.NEXT_PUBLIC_WITHDRAWAL_PROCESSING_HOURS || '24',
};

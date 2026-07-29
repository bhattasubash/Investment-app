export const WITHDRAWAL_FEE_PERCENT = 12; // 12% fee deduction
export const WITHDRAWAL_FEE_RATIO = 0.12;

export const DAILY_COMPOUNDING_RATE_PERCENT = 1.00; // 1% daily compounding yield
export const DAILY_COMPOUNDING_RATE_RATIO = 0.01;

export const LOCK_PERIOD_DAYS = 90; // 90-day lock commitment
export const MIN_WITHDRAWAL_AMOUNT_USDT = 50;
export const MAX_DAILY_WITHDRAWAL_LIMIT_USDT = 3000;

// ─── Rank System Constants ────────────────────────────────────────────────────
// A "qualifying team member" = a referred user who has at least one APPROVED deposit.
// Registrations with no approved deposit are explicitly excluded (anti-abuse rule).
//
// Level 1: requires 6 direct qualifying members (minimum threshold).
// Users may invite more than 6 — every additional qualifying member still counts
// toward levels 2–7 (which look at how many direct members are THEMSELVES ranked).
//
// All thresholds are stored here so business rules can be adjusted without
// modifying rank computation logic.

export const RANK_LEVEL_1_DIRECT_COUNT = 6;          // Level 1: 6 direct qualifying members

// Level 2: ≥3 direct members at Rank ≥ 1, total downline ≥ 40
export const RANK_LEVEL_2_DIRECT_RANK_MIN      = 1;  // minimum rank of those direct members
export const RANK_LEVEL_2_DIRECT_COUNT_AT_RANK = 3;  // how many direct members must be at that rank
export const RANK_LEVEL_2_TOTAL_TEAM_SIZE      = 40;

// Level 3: ≥3 direct members at Rank ≥ 2, total downline ≥ 100
export const RANK_LEVEL_3_DIRECT_RANK_MIN      = 2;
export const RANK_LEVEL_3_DIRECT_COUNT_AT_RANK = 3;
export const RANK_LEVEL_3_TOTAL_TEAM_SIZE      = 100;

// Level 4: ≥4 direct members at Rank ≥ 3, total downline ≥ 500
export const RANK_LEVEL_4_DIRECT_RANK_MIN      = 3;
export const RANK_LEVEL_4_DIRECT_COUNT_AT_RANK = 4;
export const RANK_LEVEL_4_TOTAL_TEAM_SIZE      = 500;

// Level 5: ≥5 direct members at Rank ≥ 4, total downline ≥ 1,000
export const RANK_LEVEL_5_DIRECT_RANK_MIN      = 4;
export const RANK_LEVEL_5_DIRECT_COUNT_AT_RANK = 5;
export const RANK_LEVEL_5_TOTAL_TEAM_SIZE      = 1000;

// Level 6: ≥6 direct members at Rank ≥ 5, total downline ≥ 2,000
export const RANK_LEVEL_6_DIRECT_RANK_MIN      = 5;
export const RANK_LEVEL_6_DIRECT_COUNT_AT_RANK = 6;
export const RANK_LEVEL_6_TOTAL_TEAM_SIZE      = 2000;

// Level 7: ≥7 direct members at Rank ≥ 6, total downline ≥ 5,000
export const RANK_LEVEL_7_DIRECT_RANK_MIN      = 6;
export const RANK_LEVEL_7_DIRECT_COUNT_AT_RANK = 7;
export const RANK_LEVEL_7_TOTAL_TEAM_SIZE      = 5000;

/** Minimum rank a user starts at (cosmetic default — not a real qualification). */
export const RANK_DEFAULT = 0;

/** The number of rank levels supported by the platform. Same as RANK_LEVELS.length. */
export const RANK_COUNT = 7;

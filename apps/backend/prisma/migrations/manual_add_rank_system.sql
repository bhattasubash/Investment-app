-- ============================================================
-- Migration: add_rank_system
-- Generated from: apps/backend/prisma/schema.prisma
-- Apply this manually if Docker is not available:
--   Run as app_user against the investment_platform DB
-- ============================================================

-- 1. Add new columns to users table
ALTER TABLE "users"
  ALTER COLUMN "currentRank" SET DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "directQualifyingCount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "totalTeamSize" INTEGER NOT NULL DEFAULT 0;

-- Update existing rows: reset currentRank from old default (1) to 0 (unranked) 
-- so that no one has a rank until the first real recalculation.
-- IMPORTANT: Comment this out if you want to preserve existing rank values.
-- UPDATE "users" SET "currentRank" = 0 WHERE "currentRank" = 1;

-- 2. Add index on currentRank
CREATE INDEX IF NOT EXISTS "users_currentRank_idx" ON "users"("currentRank");

-- 3. Create rank_history table
CREATE TABLE IF NOT EXISTS "rank_history" (
    "id"            UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId"        UUID NOT NULL,
    "previousRank"  INTEGER NOT NULL,
    "newRank"       INTEGER NOT NULL,
    "changeReason"  VARCHAR(20) NOT NULL,
    "triggeredBy"   VARCHAR(20) NOT NULL,
    "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rank_history_pkey" PRIMARY KEY ("id")
);

-- 4. Add foreign key constraint on rank_history
ALTER TABLE "rank_history"
  ADD CONSTRAINT "rank_history_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;

-- 5. Add indexes on rank_history
CREATE INDEX IF NOT EXISTS "rank_history_userId_idx" ON "rank_history"("userId");
CREATE INDEX IF NOT EXISTS "rank_history_createdAt_idx" ON "rank_history"("createdAt");

-- 6. Record this migration in the _prisma_migrations table so prisma migrate doesn't re-apply it
-- (Only needed if you run this manually INSTEAD of prisma migrate dev)
INSERT INTO "_prisma_migrations" (
  "id", "checksum", "finished_at", "migration_name", "logs", "rolled_back_at",
  "started_at", "applied_steps_count"
) VALUES (
  gen_random_uuid(),
  'manual_migration_rank_system',
  CURRENT_TIMESTAMP,
  'add_rank_system',
  NULL,
  NULL,
  CURRENT_TIMESTAMP,
  1
) ON CONFLICT DO NOTHING;

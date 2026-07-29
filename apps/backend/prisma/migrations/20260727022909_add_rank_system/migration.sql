-- AlterTable
ALTER TABLE "users" ADD COLUMN     "directQualifyingCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalTeamSize" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "currentRank" SET DEFAULT 0;

-- CreateTable
CREATE TABLE "rank_history" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "previousRank" INTEGER NOT NULL,
    "newRank" INTEGER NOT NULL,
    "changeReason" VARCHAR(20) NOT NULL,
    "triggeredBy" VARCHAR(20) NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rank_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "rank_history_userId_idx" ON "rank_history"("userId");

-- CreateIndex
CREATE INDEX "rank_history_createdAt_idx" ON "rank_history"("createdAt");

-- CreateIndex
CREATE INDEX "users_currentRank_idx" ON "users"("currentRank");

-- AddForeignKey
ALTER TABLE "rank_history" ADD CONSTRAINT "rank_history_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

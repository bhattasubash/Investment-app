-- AlterTable
ALTER TABLE "deposits" ADD COLUMN "txid" VARCHAR(128);

-- CreateIndex
CREATE UNIQUE INDEX "deposits_txid_key" ON "deposits"("txid");

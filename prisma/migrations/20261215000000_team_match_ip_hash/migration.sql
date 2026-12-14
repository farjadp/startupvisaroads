-- Team matching, security review 14 Dec 2026: the per-IP daily limit is
-- counted in the database (salted IP hash, never the IP), and a consent
-- record can no longer be deleted out from under a request.
-- AlterTable (additive)
ALTER TABLE "TeamMatchRequest" ADD COLUMN "ipHash" TEXT;

-- CreateIndex
CREATE INDEX "TeamMatchRequest_ipHash_createdAt_idx" ON "TeamMatchRequest"("ipHash", "createdAt");
CREATE INDEX "TeamMatchRequest_createdAt_idx" ON "TeamMatchRequest"("createdAt");

-- AlterForeignKey: SET NULL → RESTRICT
ALTER TABLE "TeamMatchRequest" DROP CONSTRAINT "TeamMatchRequest_consentId_fkey";
ALTER TABLE "TeamMatchRequest" ADD CONSTRAINT "TeamMatchRequest_consentId_fkey" FOREIGN KEY ("consentId") REFERENCES "ConsentRecord"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

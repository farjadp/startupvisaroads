-- Investor team-matching requests (/fa/which-path, website v2). Additive only.
-- CreateTable
CREATE TABLE "TeamMatchRequest" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "budget" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "skills" TEXT NOT NULL DEFAULT '[]',
    "skillsNote" TEXT,
    "english" TEXT NOT NULL,
    "otherLanguages" TEXT,
    "countries" TEXT NOT NULL DEFAULT '[]',
    "timeline" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "telegram" TEXT,
    "email" TEXT,
    "whatsapp" TEXT,
    "notes" TEXT,
    "passport" TEXT,
    "persona" TEXT,
    "source" TEXT,
    "consentId" TEXT,
    "adminNotes" TEXT,

    CONSTRAINT "TeamMatchRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TeamMatchRequest_status_createdAt_idx" ON "TeamMatchRequest"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "TeamMatchRequest" ADD CONSTRAINT "TeamMatchRequest_consentId_fkey" FOREIGN KEY ("consentId") REFERENCES "ConsentRecord"("id") ON DELETE SET NULL ON UPDATE CASCADE;


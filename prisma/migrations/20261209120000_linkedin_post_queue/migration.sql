-- LinkedIn page queue (lib/linkedin/). Additive only.
CREATE TABLE "LinkedinPost" (
    "id" TEXT NOT NULL,
    "destination" TEXT NOT NULL DEFAULT 'linkedin-visaroads',
    "sourceType" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "sourceTitle" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "scheduledFor" TIMESTAMP(3),
    "issues" TEXT NOT NULL DEFAULT '[]',
    "aiModel" TEXT,
    "approvedBy" TEXT,
    "approvedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "postUrn" TEXT,
    "commentUrn" TEXT,
    "error" TEXT,
    "commentError" TEXT,
    "impressions" INTEGER,
    "clicks" INTEGER,
    "reactions" INTEGER,
    "comments" INTEGER,
    "statsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LinkedinPost_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LinkedinPost_destination_sourceType_sourceId_key" ON "LinkedinPost"("destination", "sourceType", "sourceId");
CREATE INDEX "LinkedinPost_status_scheduledFor_idx" ON "LinkedinPost"("status", "scheduledFor");

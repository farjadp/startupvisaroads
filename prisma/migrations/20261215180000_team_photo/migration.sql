-- «همکاران» (15 Dec 2026): team photos uploaded in admin. Additive: one new table.
-- CreateTable
CREATE TABLE "TeamPhoto" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'portrait',
    "url" TEXT NOT NULL,
    "caption" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TeamPhoto_memberId_kind_idx" ON "TeamPhoto"("memberId", "kind");

-- CreateIndex
CREATE INDEX "TeamPhoto_kind_active_idx" ON "TeamPhoto"("kind", "active");

-- «همکاران» (24 Dec 2026): team profiles edited in admin. Additive: one new table.
-- CreateTable
CREATE TABLE "TeamProfile" (
    "memberId" TEXT NOT NULL,
    "name" TEXT,
    "nameFa" TEXT,
    "role" TEXT,
    "roleFa" TEXT,
    "linkedin" TEXT,
    "meetingKind" TEXT,
    "meetingZone" TEXT,
    "meetingFrom" INTEGER,
    "meetingTo" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeamProfile_pkey" PRIMARY KEY ("memberId")
);

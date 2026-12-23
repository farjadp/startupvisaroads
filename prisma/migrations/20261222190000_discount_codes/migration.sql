-- Discount codes of the idea assessment, 22 Dec 2026. Additive: one table, two nullable columns and an index.
ALTER TABLE "Booking" ADD COLUMN "discountCode" TEXT;
ALTER TABLE "Booking" ADD COLUMN "priceAfter" INTEGER;

CREATE TABLE "DiscountCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "plan" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "maxUses" INTEGER,
    "usedBefore" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3),
    "email" TEXT,
    "note" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiscountCode_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Booking_discountCode_idx" ON "Booking"("discountCode");
CREATE UNIQUE INDEX "DiscountCode_code_key" ON "DiscountCode"("code");

-- Own booking, 15 Dec 2026: other people the visitor invites to the same
-- meeting (at most five emails, comma separated). Additive, nullable.
-- AlterTable
ALTER TABLE "Booking" ADD COLUMN "guests" TEXT;

-- Own booking, 15 Dec 2026: the Meet link, the guest's Telegram chat (linked
-- by «/start <token>») and the two reminder marks. Additive: five nullable
-- columns, no backfill, nothing dropped.
-- AlterTable
ALTER TABLE "Booking" ADD COLUMN "meetUrl" TEXT;
ALTER TABLE "Booking" ADD COLUMN "telegramChatId" TEXT;
ALTER TABLE "Booking" ADD COLUMN "telegramLinkedAt" TIMESTAMP(3);
ALTER TABLE "Booking" ADD COLUMN "reminder24SentAt" TIMESTAMP(3);
ALTER TABLE "Booking" ADD COLUMN "reminder1SentAt" TIMESTAMP(3);

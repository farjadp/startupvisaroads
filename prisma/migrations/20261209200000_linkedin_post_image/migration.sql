-- LinkedIn page posts carry a picture (lib/linkedin/image.ts). Additive only.
ALTER TABLE "LinkedinPost" ADD COLUMN "imageUrl" TEXT;
ALTER TABLE "LinkedinPost" ADD COLUMN "imageUrn" TEXT;
ALTER TABLE "LinkedinPost" ADD COLUMN "imageError" TEXT;

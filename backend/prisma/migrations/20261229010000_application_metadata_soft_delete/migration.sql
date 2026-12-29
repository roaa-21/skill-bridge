-- Add fields without rewriting existing application history.
ALTER TYPE "OpportunityStatus" ADD VALUE IF NOT EXISTS 'DELETED';
ALTER TABLE "Application" ADD COLUMN "match" INTEGER,
 ADD COLUMN "createdAt" TIMESTAMP(3);
ALTER TABLE "Application" ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Application" ADD CONSTRAINT "Application_match_range" CHECK ("match" IS NULL OR "match" BETWEEN 0 AND 100);

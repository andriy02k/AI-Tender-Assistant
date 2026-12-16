-- AlterTable
ALTER TABLE "Tender" ADD COLUMN     "aiExplanation" TEXT,
ADD COLUMN     "analyzedAt" TIMESTAMP(3),
ADD COLUMN     "recommendation" TEXT,
ADD COLUMN     "relevanceScore" INTEGER,
ADD COLUMN     "requirements" JSONB,
ADD COLUMN     "risks" JSONB;

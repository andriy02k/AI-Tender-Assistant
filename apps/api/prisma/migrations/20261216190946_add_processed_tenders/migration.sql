-- CreateTable
CREATE TABLE "ProcessedTender" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'prozorro',
    "title" TEXT NOT NULL,
    "contentHash" TEXT NOT NULL,
    "relevanceScore" INTEGER NOT NULL,
    "recommendation" TEXT NOT NULL,
    "aiExplanation" TEXT NOT NULL,
    "risks" JSONB,
    "requirements" JSONB,
    "processedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProcessedTender_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProcessedTender_processedAt_idx" ON "ProcessedTender"("processedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProcessedTender_source_externalId_key" ON "ProcessedTender"("source", "externalId");

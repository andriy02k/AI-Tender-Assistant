-- CreateTable
CREATE TABLE "Tender" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'prozorro',
    "title" TEXT NOT NULL,
    "description" TEXT,
    "buyerName" TEXT,
    "amount" DECIMAL(14,2),
    "currency" TEXT DEFAULT 'UAH',
    "status" TEXT,
    "tenderUrl" TEXT,
    "publishedAt" TIMESTAMP(3),
    "deadlineAt" TIMESTAMP(3),
    "rawData" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tender_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Tender_publishedAt_idx" ON "Tender"("publishedAt");

-- CreateIndex
CREATE INDEX "Tender_status_idx" ON "Tender"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Tender_source_externalId_key" ON "Tender"("source", "externalId");

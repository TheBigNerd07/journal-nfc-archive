ALTER TABLE "ImportantPage" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;

UPDATE "ImportantPage"
SET "sortOrder" = "id";

CREATE INDEX "ImportantPage_journalId_sortOrder_idx"
ON "ImportantPage"("journalId", "sortOrder");

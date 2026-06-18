ALTER TABLE "Journal" ADD COLUMN "type" TEXT NOT NULL DEFAULT 'STANDARD';
ALTER TABLE "Journal" ADD COLUMN "publicEnabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Journal" ADD COLUMN "publicSlug" TEXT;
ALTER TABLE "Journal" ADD COLUMN "publicShowDates" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Journal" ADD COLUMN "publicShowStatus" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Journal" ADD COLUMN "publicShowLocation" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Journal" ADD COLUMN "publicShowDescription" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Journal" ADD COLUMN "publicShowTopics" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Journal" ADD COLUMN "publicShowPages" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Journal" ADD COLUMN "publicShowNotes" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Journal" ADD COLUMN "publicShowFiles" BOOLEAN NOT NULL DEFAULT false;

UPDATE "Journal"
SET "publicSlug" = lower(hex(randomblob(16)))
WHERE "publicSlug" IS NULL;

CREATE UNIQUE INDEX "Journal_publicSlug_key" ON "Journal"("publicSlug");
CREATE INDEX "Journal_type_idx" ON "Journal"("type");

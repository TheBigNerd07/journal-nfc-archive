ALTER TABLE "ImportantPage" ADD COLUMN "publicVisible" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "JournalFile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "originalName" TEXT NOT NULL,
    "storedName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "journalId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "JournalFile_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "Journal" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "PublicAccess" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "journalId" TEXT NOT NULL,
    "ipHash" TEXT,
    "userAgent" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PublicAccess_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "Journal" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "JournalFile_storedName_key" ON "JournalFile"("storedName");
CREATE INDEX "JournalFile_journalId_createdAt_idx" ON "JournalFile"("journalId", "createdAt");
CREATE INDEX "PublicAccess_journalId_createdAt_idx" ON "PublicAccess"("journalId", "createdAt");

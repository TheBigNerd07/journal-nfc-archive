-- CreateTable
CREATE TABLE "Journal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "startDate" DATETIME,
    "endDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "physicalLocation" TEXT,
    "description" TEXT,
    "notes" TEXT,
    "pdfScanLink" TEXT,
    "fileLinks" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ImportantPage" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "pageNumber" TEXT NOT NULL,
    "shortTitle" TEXT NOT NULL,
    "description" TEXT,
    "journalId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ImportantPage_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "Journal" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "JournalTag" (
    "journalId" TEXT NOT NULL,
    "tagId" INTEGER NOT NULL,
    PRIMARY KEY ("journalId", "tagId"),
    CONSTRAINT "JournalTag_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "Journal" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JournalTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ImportantPageTag" (
    "importantPageId" INTEGER NOT NULL,
    "tagId" INTEGER NOT NULL,
    PRIMARY KEY ("importantPageId", "tagId"),
    CONSTRAINT "ImportantPageTag_importantPageId_fkey" FOREIGN KEY ("importantPageId") REFERENCES "ImportantPage" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ImportantPageTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Journal_status_idx" ON "Journal"("status");
CREATE INDEX "Journal_title_idx" ON "Journal"("title");
CREATE INDEX "ImportantPage_journalId_idx" ON "ImportantPage"("journalId");
CREATE UNIQUE INDEX "Tag_name_key" ON "Tag"("name");
CREATE INDEX "JournalTag_tagId_idx" ON "JournalTag"("tagId");
CREATE INDEX "ImportantPageTag_tagId_idx" ON "ImportantPageTag"("tagId");

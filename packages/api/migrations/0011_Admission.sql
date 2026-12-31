-- AlterTable
ALTER TABLE "events" ADD COLUMN "sockbaseEventId" TEXT;

-- CreateTable
CREATE TABLE "admission_properties" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eventId" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "hashId" TEXT NOT NULL,
    CONSTRAINT "admission_properties_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Add new columns as nullable first.
ALTER TABLE "Book"
ADD COLUMN "isbn" TEXT,
ADD COLUMN "totalCopies" INTEGER;

ALTER TABLE "User"
ADD COLUMN "passwordHash" TEXT;

-- Give existing books unique placeholder ISBNs and an initial copy count.
UPDATE "Book"
SET
  "isbn" = 'LIB-' || LPAD("id"::TEXT, 10, '0'),
  "totalCopies" = 1
WHERE "isbn" IS NULL;

-- Make the Book columns mandatory.
ALTER TABLE "Book"
ALTER COLUMN "isbn" SET NOT NULL,
ALTER COLUMN "totalCopies" SET NOT NULL;

-- Enforce ISBN uniqueness.
CREATE UNIQUE INDEX "Book_isbn_key" ON "Book"("isbn");

-- Make passwordHash mandatory.
ALTER TABLE "User"
ALTER COLUMN "passwordHash" SET NOT NULL;

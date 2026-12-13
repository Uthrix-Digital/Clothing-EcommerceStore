-- Subcategories inside main categories, and age ranges for "Shop by age".
-- Additive only: existing products keep their category and get no
-- subcategory and no age ranges, so they list exactly as before, and the
-- code that is live while this runs ignores the new tables and column.

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "subcategoryId" UUID;

-- CreateTable
CREATE TABLE "Subcategory" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "categoryId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Subcategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgeRange" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "label" TEXT NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'Years',
    "slug" TEXT NOT NULL,
    "image" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgeRange_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductAgeRange" (
    "productId" UUID NOT NULL,
    "ageRangeId" UUID NOT NULL,

    CONSTRAINT "ProductAgeRange_pkey" PRIMARY KEY ("productId","ageRangeId")
);

-- CreateIndex
CREATE INDEX "Subcategory_categoryId_isActive_position_idx" ON "Subcategory"("categoryId", "isActive", "position");

-- CreateIndex
CREATE UNIQUE INDEX "Subcategory_categoryId_slug_key" ON "Subcategory"("categoryId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "Subcategory_categoryId_name_key" ON "Subcategory"("categoryId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "AgeRange_slug_key" ON "AgeRange"("slug");

-- CreateIndex
CREATE INDEX "AgeRange_isActive_position_idx" ON "AgeRange"("isActive", "position");

-- CreateIndex
CREATE INDEX "ProductAgeRange_ageRangeId_idx" ON "ProductAgeRange"("ageRangeId");

-- CreateIndex
CREATE INDEX "Product_subcategoryId_idx" ON "Product"("subcategoryId");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "Subcategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subcategory" ADD CONSTRAINT "Subcategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductAgeRange" ADD CONSTRAINT "ProductAgeRange_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductAgeRange" ADD CONSTRAINT "ProductAgeRange_ageRangeId_fkey" FOREIGN KEY ("ageRangeId") REFERENCES "AgeRange"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- The store's starting age ranges, without photos (added on
-- /admin/age-ranges). The store shows a range only once products are
-- tagged with it, so these stay invisible until then.
INSERT INTO "AgeRange" ("label", "unit", "slug", "position") VALUES
    ('0 - 2', 'Years', '0-2-years', 0),
    ('3 - 4', 'Years', '3-4-years', 10),
    ('4 - 7', 'Years', '4-7-years', 20),
    ('7 - 10', 'Years', '7-10-years', 30),
    ('10 - 12', 'Years', '10-12-years', 40)
ON CONFLICT ("slug") DO NOTHING;

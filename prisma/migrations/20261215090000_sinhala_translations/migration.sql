-- Sinhala text for the /si store. Every column is nullable (null = show the
-- English), so this is additive and safe with the code that is live now.
ALTER TABLE "Product" ADD COLUMN "nameSi" TEXT,
ADD COLUMN "descriptionSi" TEXT,
ADD COLUMN "fullDescriptionSi" TEXT;

ALTER TABLE "Category" ADD COLUMN "nameSi" TEXT;

ALTER TABLE "Subcategory" ADD COLUMN "nameSi" TEXT;

ALTER TABLE "AgeRange" ADD COLUMN "unitSi" TEXT;

ALTER TABLE "HeroSlide" ADD COLUMN "titleSi" TEXT;

ALTER TABLE "GalleryPhoto" ADD COLUMN "altSi" TEXT;

ALTER TABLE "FeaturedBanner" ADD COLUMN "titleSi" TEXT,
ADD COLUMN "descriptionSi" TEXT,
ADD COLUMN "buttonLabelSi" TEXT;

-- The language an order was placed in (receipt email language)
ALTER TABLE "Order" ADD COLUMN "locale" TEXT NOT NULL DEFAULT 'en';

-- Admin control of the home page best sellers rail
CREATE TABLE "BestSellersSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "title" TEXT NOT NULL DEFAULT 'The best sellers',
    "autoFill" BOOLEAN NOT NULL DEFAULT true,
    "maxProducts" INTEGER NOT NULL DEFAULT 10,
    "salesDays" INTEGER NOT NULL DEFAULT 90,
    "autoplaySeconds" INTEGER NOT NULL DEFAULT 4,
    "updatedAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BestSellersSettings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "BestSellerPick" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "productId" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BestSellerPick_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "BestSellerPick_productId_key" ON "BestSellerPick"("productId");

ALTER TABLE "BestSellerPick" ADD CONSTRAINT "BestSellerPick_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

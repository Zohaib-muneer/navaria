ALTER TABLE "Product"
  ADD COLUMN "storefrontData" JSONB;

ALTER TABLE "ProductVariant"
  ADD COLUMN "compareAtPrice" DOUBLE PRECISION;

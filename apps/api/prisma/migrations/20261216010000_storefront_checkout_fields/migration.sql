ALTER TABLE "Order"
  ADD COLUMN "paymentFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
  ADD COLUMN "shippingPostalCode" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "shippingCountry" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "paymentReference" TEXT,
  ADD COLUMN "paymentInstructions" TEXT;

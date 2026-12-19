import { z } from "zod";

export const UpdateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]),
});

export const DeleteOrderSchema = z.object({
  orderId: z.string().min(1),
});

export const DeleteProductSchema = z.object({
  slug: z.string().min(2),
});

export const UpdateCustomerRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["customer", "vip", "admin"]),
});

export const UpsertProductSchema = z.object({
  slug: z.string().min(2),
  title: z.string().min(2),
  subtitle: z.string().min(2),
  description: z.string().min(4),
  category: z.enum(["fragrance", "oil", "deal"]),
  pricingTier: z.enum(["regular", "sale", "deal"]),
  dealTag: z.string().optional(),
  concentration: z.string().min(2),
  scentFamily: z.string().min(2),
  oilBase: z.string().optional(),
  alcoholFree: z.boolean(),
  craftStory: z.string(),
  layeringTip: z.string(),
  pairedSlug: z.string().optional(),
  rating: z.number().min(1).max(5),
  reviewCount: z.number().int().nonnegative(),
  longevityScore: z.number().int().min(1).max(10),
  sillageScore: z.number().int().min(1).max(10),
  seasonality: z.array(z.string()).default([]),
  occasions: z.array(z.string()).default([]),
  topNotes: z.array(z.string()).default([]),
  heartNotes: z.array(z.string()).default([]),
  baseNotes: z.array(z.string()).default([]),
  longevityHours: z.number().int().min(1).max(48).default(8),
  sillage: z.string().default("Moderate"),
  imageUrl: z.string().min(1).max(1_000_000),
  imageAlt: z.string().min(1),
  imageCredit: z.string().optional(),
  featured: z.boolean().default(false),
  bestseller: z.boolean().default(false),
  stockMl: z.number().int().nonnegative().default(1000),
  lowStockThresholdMl: z.number().int().nonnegative().default(500),
  variants: z
    .array(
      z.object({
        label: z.string().min(1),
        volume: z.string().regex(/^\d+/),
        price: z.number().positive(),
        compareAtPrice: z.number().positive().optional(),
        inStock: z.boolean(),
      })
    )
    .min(1),
});

export const CreatePromotionSchema = z.object({
  code: z.string().trim().min(3).toUpperCase(),
  description: z.string().trim().min(3),
  discountPercent: z.number().int().min(1).max(90),
  minSubtotal: z.number().nonnegative().default(0),
});

export const UpdatePromotionSchema = z.object({
  code: z.string().trim().min(3).toUpperCase(),
  enabled: z.boolean().optional(),
  label: z.string().trim().min(1).optional(),
  discountPercent: z.number().int().min(1).max(90).optional(),
});

export const DeletePromotionSchema = z.object({
  code: z.string().trim().min(3).toUpperCase(),
});

export const StorefrontSettingsSchema = z.object({
  announcement: z.string(),
  brandName: z.string(),
  tagline: z.string(),
  supportEmail: z.string(),
  supportPhone: z.string(),
  supportHours: z.string(),
  freeShippingThreshold: z.number().nonnegative(),
  freeSampleThreshold: z.number().nonnegative(),
  locations: z.array(
    z.object({
      id: z.string(),
      city: z.string(),
      name: z.string(),
      address: z.string(),
      hours: z.string(),
      phone: z.string(),
      services: z.array(z.string()),
      isFlagship: z.boolean(),
    })
  ),
  paymentMethods: z.array(
    z.object({
      id: z.enum(["bank_transfer", "cod"]),
      label: z.string(),
      subtitle: z.string(),
      badge: z.string().optional(),
      feeAmount: z.number().nonnegative(),
      maxOrderTotal: z.number().positive().optional(),
      enabled: z.boolean(),
    })
  ),
});

export const UpdateStorefrontSettingsSchema = z.object({
  settings: StorefrontSettingsSchema,
});

export const UpsertContentSchema = z.object({
  key: z.string().min(2),
  title: z.string().min(1),
  body: z.string().min(1),
});
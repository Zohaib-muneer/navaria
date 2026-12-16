import { z } from 'zod';
export const ProductCategorySchema = z.enum(['fragrance', 'oil', 'deal']);
export type ProductCategory = z.infer<typeof ProductCategorySchema>;

export const PricingTierSchema = z.enum(['regular', 'sale', 'deal']);
export type PricingTier = z.infer<typeof PricingTierSchema>;

export const ScentFamilySchema = z.enum([
  'Oud & Resin',
  'Botanical Citrus',
  'Velvet Floral',
  'Spiced Amber',
  'Green Moss & Vetiver',
]);
export type ScentFamily = z.infer<typeof ScentFamilySchema>;

export const ProductVariantSchema = z.object({
  id: z.string(),
  label: z.string(),
  volume: z.string(),
  price: z.number().positive(),
  compareAtPrice: z.number().positive().optional(),
  inStock: z.boolean().default(true),
});
export type ProductVariant = z.infer<typeof ProductVariantSchema>;

export const ScentNotesSchema = z.object({
  top: z.array(z.string()).min(1),
  heart: z.array(z.string()).min(1),
  base: z.array(z.string()).min(1),
});
export type ScentNotes = z.infer<typeof ScentNotesSchema>;

export const ProductImageSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
  credit: z.string().optional(),
});
export type ProductImage = z.infer<typeof ProductImageSchema>;

export const ProductSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  subtitle: z.string(),
  category: ProductCategorySchema,
  pricingTier: PricingTierSchema,
  dealTag: z.string().optional(),
  scentFamily: ScentFamilySchema,
  concentration: z.string(),
  oilBase: z.string().optional(),
  alcoholFree: z.boolean(),
  description: z.string(),
  craftStory: z.string(),
  layeringTip: z.string(),
  pairedSlug: z.string().optional(),
  rating: z.number().min(1).max(5),
  reviewCount: z.number().int().nonnegative(),
  longevityHours: z.number().int().min(1).max(36),
  longevityScore: z.number().int().min(1).max(10),
  sillageScore: z.number().int().min(1).max(10),
  seasonality: z.array(z.string()),
  occasions: z.array(z.string()),
  notes: ScentNotesSchema,
  variants: z.array(ProductVariantSchema).min(1),
  image: ProductImageSchema,
  featured: z.boolean().default(false),
  bestseller: z.boolean().default(false),
});
export type Product = z.infer<typeof ProductSchema>;

export const StoreLocationSchema = z.object({
  id: z.string(),
  city: z.string(),
  name: z.string(),
  address: z.string(),
  hours: z.string(),
  phone: z.string(),
  services: z.array(z.string()),
  isFlagship: z.boolean().default(false),
});
export type StoreLocation = z.infer<typeof StoreLocationSchema>;

export const SommelierRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(1200),
      }),
    )
    .min(1)
    .max(20),
});
export type SommelierRequest = z.infer<typeof SommelierRequestSchema>;
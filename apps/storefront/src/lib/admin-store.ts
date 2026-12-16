import { PRODUCTS, STORE_INFO, STORE_LOCATIONS } from "@/data/products";
import { PROMO_CODES, PAYMENT_METHODS } from "@/data/payment-methods";
import type { Product } from "@/lib/schemas";

export interface Promotion {
  code: string;
  label: string;
  discountRate: number;
  enabled: boolean;
}

export interface AdminContent {
  announcement: string;
  brandName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  supportHours: string;
  freeShippingThreshold: number;
  freeSampleThreshold: number;
}

interface AdminMemoryStore {
  products: Product[];
  promotions: Promotion[];
  content: AdminContent;
  paymentMethods: typeof PAYMENT_METHODS;
  locations: typeof STORE_LOCATIONS;
}

const globalForAdmin = globalThis as unknown as {
  __navariaAdminMemory?: AdminMemoryStore;
};

function cloneProduct(product: Product): Product {
  return {
    ...product,
    variants: product.variants.map((variant) => ({ ...variant })),
    seasonality: [...product.seasonality],
    occasions: [...product.occasions],
    notes: {
      top: [...product.notes.top],
      heart: [...product.notes.heart],
      base: [...product.notes.base],
    },
  };
}

export function getAdminStore(): AdminMemoryStore {
  if (!globalForAdmin.__navariaAdminMemory) {
    globalForAdmin.__navariaAdminMemory = {
      products: PRODUCTS.map(cloneProduct),
      promotions: Object.entries(PROMO_CODES).map(([code, promo]) => ({
        code,
        label: promo.label,
        discountRate: promo.discountRate,
        enabled: true,
      })),
      content: {
        announcement: "Complimentary 3ml Attar Sample Over Rs 110",
        brandName: STORE_INFO.brandName,
        tagline: STORE_INFO.tagline,
        supportEmail: STORE_INFO.email,
        supportPhone: STORE_INFO.whatsapp,
        supportHours: STORE_INFO.supportHours,
        freeShippingThreshold: STORE_INFO.freeShippingThreshold,
        freeSampleThreshold: STORE_INFO.freeSampleThreshold,
      },
      paymentMethods: PAYMENT_METHODS.map((method) => ({ ...method })),
      locations: STORE_LOCATIONS.map((location) => ({
        ...location,
        services: [...location.services],
      })),
    };
  }
  return globalForAdmin.__navariaAdminMemory;
}

export function updateAdminProduct(
  slug: string,
  updates: Partial<Product>
): Product | null {
  const store = getAdminStore();
  const index = store.products.findIndex((product) => product.slug === slug);
  if (index < 0) return null;
  const previousSlug = store.products[index].slug;
  const existingId = store.products[index].id;
  const existingVariants = store.products[index].variants;
  const normalizedVariants = updates.variants
    ? updates.variants.map((variant) => {
        const existing = existingVariants.find(
          (item) => item.id === variant.id
        );
        return {
          ...variant,
          id: existing?.id ?? `variant-${crypto.randomUUID().slice(0, 8)}`,
        };
      })
    : existingVariants;
  store.products[index] = {
    ...store.products[index],
    ...updates,
    id: existingId,
    variants: normalizedVariants,
  };
  const publicProduct = PRODUCTS.find((product) => product.slug === previousSlug);
  if (publicProduct) {
    Object.assign(publicProduct, store.products[index]);
  }
  return cloneProduct(store.products[index]);
}

export function createAdminProduct(input: Product): Product {
  const store = getAdminStore();
  const slug = input.slug.trim();
  if (store.products.some((product) => product.slug === slug)) {
    throw new Error("A product with this slug already exists.");
  }
  const product = cloneProduct(input);
  product.id = `product-${crypto.randomUUID().slice(0, 8)}`;
  product.variants = product.variants.map((variant) => ({
    ...variant,
    id: `variant-${crypto.randomUUID().slice(0, 8)}`,
  }));

  store.products.unshift(product);
  PRODUCTS.unshift(cloneProduct(product));
  return cloneProduct(product);
}

export function deleteAdminProduct(slug: string): boolean {
  const store = getAdminStore();
  const index = store.products.findIndex((product) => product.slug === slug);
  if (index < 0) return false;
  store.products.splice(index, 1);
  const publicIndex = PRODUCTS.findIndex((product) => product.slug === slug);
  if (publicIndex >= 0) PRODUCTS.splice(publicIndex, 1);
  return true;
}

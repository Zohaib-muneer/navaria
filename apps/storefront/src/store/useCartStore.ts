'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, ProductVariant } from '@/lib/schemas';
import { getAvailableVariants, PRODUCTS, STORE_INFO } from '@/data/products';

type PromoCode = keyof typeof STORE_INFO.promoCodes;

const LEGACY_PROMO_CODE_ALIASES: Record<string, PromoCode> = {
  MONGIA15: 'NAVARIA15',
};

function isPromoCode(code: string): code is PromoCode {
  return Object.hasOwn(STORE_INFO.promoCodes, code);
}

function normalizePromoCode(code: string): PromoCode | null {
  if (isPromoCode(code)) return code;
  return LEGACY_PROMO_CODE_ALIASES[code] ?? null;
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  category: Product['category'];
  concentration: string;
  variant: ProductVariant;
  image: Product['image'];
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  promoCode: string | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
  getCompareAtTotal: () => number;
  getPromoDiscount: () => number;
  getFinalTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      promoCode: null,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (product, variant, quantity = 1) => {
        if (!variant.inStock) return;
        const key = `${product.id}__${variant.id}`;
        set((state) => {
          const existing = state.items.find((item) => item.key === key);
          if (existing) {
            return {
              isOpen: true,
              items: state.items.map((item) =>
                item.key === key ? { ...item, quantity: item.quantity + quantity } : item,
              ),
            };
          }
          return {
            isOpen: true,
            items: [
              ...state.items,
              {
                key,
                productId: product.id,
                slug: product.slug,
                name: product.name,
                category: product.category,
                concentration: product.concentration,
                variant,
                image: product.image,
                quantity,
              },
            ],
          };
        });
      },

      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((item) => item.key !== key),
        })),

      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          get().removeItem(key);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.key === key ? { ...item, quantity } : item,
          ),
        }));
      },

      applyPromoCode: (rawCode) => {
        const normalized = rawCode.trim().toUpperCase();
        const code = normalizePromoCode(normalized);
        if (code) {
          set({ promoCode: code });
          return { ok: true, message: `Applied: ${STORE_INFO.promoCodes[code].label}` };
        }
        return {
          ok: false,
          message: 'Invalid code. Try NAVARIA15 or ROYAL10.',
        };
      },

      clearPromoCode: () => set({ promoCode: null }),
      clearCart: () => set({ items: [], promoCode: null }),

      getTotalItems: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      getSubtotal: () =>
        get().items.reduce(
          (sum, item) => sum + item.variant.price * item.quantity,
          0,
        ),

      getCompareAtTotal: () =>
        get().items.reduce(
          (sum, item) =>
            sum + (item.variant.compareAtPrice ?? item.variant.price) * item.quantity,
          0,
        ),

      getPromoDiscount: () => {
        const storedCode = get().promoCode;
        if (!storedCode) return 0;
        const code = normalizePromoCode(storedCode);
        if (!code) return 0;
        const pct = STORE_INFO.promoCodes[code].discountPercent;
        return Math.round(get().getSubtotal() * (pct / 100));
      },

      getFinalTotal: () => Math.max(0, get().getSubtotal() - get().getPromoDiscount()),
    }),
    {
      name: 'mongia-storefront-cart',
      partialize: (state) => ({
        items: state.items,
        promoCode: state.promoCode,
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<CartState>;
        const availableItems = (saved.items ?? []).filter((item) => {
          const product = PRODUCTS.find(
            (candidate) => candidate.id === item.productId,
          );
          if (!product) return item.variant.inStock;
          return getAvailableVariants(product).some(
            (variant) => variant.id === item.variant.id,
          );
        });
        return {
          ...current,
          items: availableItems,
          promoCode: saved.promoCode ?? null,
        };
      },
    },
  ),
);
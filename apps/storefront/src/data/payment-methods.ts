import type { PaymentMethodType } from '@/lib/payment-schemas';

export interface PaymentMethodConfig {
  id: PaymentMethodType;
  label: string;
  subtitle: string;
  badge?: string;
  feeAmount: number;
  maxOrderTotal?: number;
  enabled: boolean;
}

export const PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    id: 'bank_transfer',
    label: 'Direct Bank Transfer / IBAN',
    subtitle: 'Wire or instant bank transfer with reference ID',
    feeAmount: 0,
    enabled: true,
  },
  {
    id: 'cod',
    label: 'Cash on Delivery (COD)',
    subtitle: 'Pay in cash when your fragrance parcel arrives',
    badge: '+Rs 5 Fee',
    feeAmount: 5,
    maxOrderTotal: 500,
    enabled: true,
  },
];

export const BANK_TRANSFER_INFO = {
  bankName: 'Navaria Private Atelier Bank',
  accountTitle: 'Navaria Fragrances Ltd.',
  iban: 'PK36MEZN0002110104598211',
  swiftCode: 'MEZNPKKA',
};

export const PROMO_CODES: Record<string, { discountRate: number; label: string }> = {
  NAVARIA15: { discountRate: 0.15, label: '15% Navaria Privilege' },
  ROYAL10: { discountRate: 0.1, label: '10% Welcome Offer' },
};

export const FREE_GIFT_THRESHOLD = 110;
export const FREE_SHIPPING_THRESHOLD = 95;
export const STANDARD_SHIPPING_FEE = 10;

export function calculatePaymentTotals(params: {
  subtotal: number;
  promoCode?: string;
  method: PaymentMethodType;
}) {
  const { subtotal, promoCode, method } = params;
  const normalizedCode = promoCode?.trim().toUpperCase() ?? '';
  const promo = PROMO_CODES[normalizedCode];

  const discount = promo ? Number((subtotal * promo.discountRate).toFixed(2)) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);

  const shipping =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;

  const methodConfig = PAYMENT_METHODS.find((m) => m.id === method);
  const paymentFee = methodConfig?.feeAmount ?? 0;

  const total = Number((discountedSubtotal + shipping + paymentFee).toFixed(2));
  const freeGiftIncluded = discountedSubtotal >= FREE_GIFT_THRESHOLD;

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount,
    appliedPromoLabel: promo?.label ?? null,
    shipping,
    paymentFee,
    total,
    freeGiftIncluded,
  };
}
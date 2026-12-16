'use client';

import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Gift, Tag } from 'lucide-react';
import {
  FREE_GIFT_THRESHOLD,
  FREE_SHIPPING_THRESHOLD,
  PAYMENT_METHODS,
  PROMO_CODES,
} from '@/data/payment-methods';
import { usePaymentStore } from '@/store/usePaymentStore';
import styles from './OrderSummary.module.css';

const StorefrontConfigSchema = z.object({
  settings: z
    .object({
      freeShippingThreshold: z.number(),
      freeSampleThreshold: z.number(),
      paymentMethods: z.array(
        z.object({
          id: z.enum(['bank_transfer', 'cod']),
          feeAmount: z.number(),
        }),
      ),
    })
    .nullable(),
  promotions: z.array(
    z.object({
      code: z.string(),
      label: z.string(),
      discountRate: z.number(),
    }),
  ),
});

type StorefrontConfig = z.infer<typeof StorefrontConfigSchema>;

export interface CheckoutLineItem {
  id: string;
  slug: string;
  sizeLabel: string;
  name: string;
  price: number;
  quantity: number;
  variant?: string;
}

interface OrderSummaryProps {
  items: CheckoutLineItem[];
  onSubmitOrder: () => void;
}

export default function OrderSummary({ items, onSubmitOrder }: OrderSummaryProps) {
  const { selectedMethod, promoCode, isProcessing, error, setPromoCode } = usePaymentStore();
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [storefrontConfig, setStorefrontConfig] = useState<StorefrontConfig | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetch('/api/storefront/config')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Store configuration unavailable (${response.status}).`);
        return StorefrontConfigSchema.parse(await response.json());
      })
      .then((config) => {
        if (active) {
          setStorefrontConfig(config);
          setConfigError(null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setStorefrontConfig(null);
          setConfigError(
            error instanceof Error ? error.message : 'Store configuration unavailable.',
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const promos =
    storefrontConfig?.promotions ??
    Object.entries(PROMO_CODES).map(([code, promo]) => ({
      code,
      label: promo.label,
      discountRate: promo.discountRate,
    }));
  const freeGiftThreshold =
    storefrontConfig?.settings?.freeSampleThreshold ?? FREE_GIFT_THRESHOLD;
  const freeShippingThreshold =
    storefrontConfig?.settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const appliedPromo = promos.find((promo) => promo.code === promoCode);
  const discount = appliedPromo
    ? Number((subtotal * appliedPromo.discountRate).toFixed(2))
    : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shipping =
    discountedSubtotal === 0 || discountedSubtotal >= freeShippingThreshold
      ? 0
      : 10;
  const paymentFee =
    storefrontConfig?.settings?.paymentMethods.find(
      (method) => method.id === selectedMethod,
    )?.feeAmount ??
    PAYMENT_METHODS.find((method) => method.id === selectedMethod)?.feeAmount ??
    0;
  const totals = {
    subtotal: Number(subtotal.toFixed(2)),
    discount,
    shipping,
    paymentFee,
    total: Number((discountedSubtotal + shipping + paymentFee).toFixed(2)),
    freeGiftIncluded: discountedSubtotal >= freeGiftThreshold,
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoCode('');
      setPromoFeedback(null);
      return;
    }

    const promo = promos.find((item) => item.code === cleaned);
    if (promo) {
      setPromoCode(cleaned);
      setPromoFeedback(`Applied: ${promo.label}`);
    } else {
      setPromoFeedback('Invalid code. Try NAVARIA15 or ROYAL10.');
    }
  };

  const amountToGift = Math.max(0, freeGiftThreshold - (subtotal - totals.discount));

  return (
    <aside className={styles.summaryCard}>
      <h2 className={styles.heading}>Order Summary</h2>

      <ul className={styles.itemList}>
        {items.map((item) => (
          <li key={`${item.id}-${item.variant ?? ''}`} className={styles.itemRow}>
            <div>
              <p className={styles.itemName}>{item.name}</p>
              <span className={styles.itemMeta}>
                Qty {item.quantity}
                {item.variant ? ` • ${item.variant}` : ''}
              </span>
            </div>
            <span className={styles.itemPrice}>
              Rs {(item.price * item.quantity).toFixed(2)}
            </span>
          </li>
        ))}
      </ul>

      <form onSubmit={handleApplyPromo} className={styles.promoForm}>
        <div className={styles.promoInputWrap}>
          <Tag size={14} />
          <input
            type="text"
            className={styles.promoInput}
            placeholder="Promo code (e.g. NAVARIA15)"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
          />
        </div>
        <button type="submit" className={styles.applyBtn}>
          Apply
        </button>
      </form>
      {promoFeedback && <p className={styles.promoNote}>{promoFeedback}</p>}
      {configError && <p className={styles.errorBox}>{configError} Using saved defaults.</p>}

      <div className={styles.giftBox}>
        <Gift size={16} />
        <span>
          {totals.freeGiftIncluded
            ? 'Free 3ml Attar Discovery Vial unlocked!'
            : `Add Rs ${amountToGift.toFixed(2)} more for a free 3ml attar vial.`}
        </span>
      </div>

      <div className={styles.breakdown}>
        <div className={styles.row}>
          <span>Subtotal</span>
          <span>Rs {totals.subtotal.toFixed(2)}</span>
        </div>
        {totals.discount > 0 && (
          <div className={`${styles.row} ${styles.discountRow}`}>
            <span>Privilege ({promoCode})</span>
            <span>-Rs {totals.discount.toFixed(2)}</span>
          </div>
        )}
        <div className={styles.row}>
          <span>Shipping</span>
          <span>{totals.shipping === 0 ? 'Complimentary' : `Rs ${totals.shipping.toFixed(2)}`}</span>
        </div>
        {totals.paymentFee > 0 && (
          <div className={styles.row}>
            <span>COD Handling Fee</span>
            <span>Rs {totals.paymentFee.toFixed(2)}</span>
          </div>
        )}
        <div className={styles.totalRow}>
          <span>Total</span>
          <span>Rs {totals.total.toFixed(2)}</span>
        </div>
      </div>

      {error && <p className={styles.errorBox}>{error}</p>}

      <button
        type="button"
        onClick={onSubmitOrder}
        disabled={isProcessing || items.length === 0}
        className={styles.payBtn}
      >
        {isProcessing
          ? 'Processing Payment...'
          : `Complete Order • Rs ${totals.total.toFixed(2)}`}
      </button>
    </aside>
  );
}
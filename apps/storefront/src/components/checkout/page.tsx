'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import CheckoutView from '@/components/checkout/CheckoutView';
import type { CheckoutLineItem } from '@/components/checkout/OrderSummary';
import { useHydrated } from '@/lib/useHydrated';
import { useCartStore } from '@/store/useCartStore';
import { usePaymentStore } from '@/store/usePaymentStore';
import styles from './page.module.css';

export default function CheckoutPage() {
  const hydrated = useHydrated();
  const items = useCartStore((state) => state.items);
  const cartPromoCode = useCartStore((state) => state.promoCode);
  const clearCart = useCartStore((state) => state.clearCart);
  const setPromoCode = usePaymentStore((state) => state.setPromoCode);
  const completedOrder = usePaymentStore((state) => state.completedOrder);

  useEffect(() => {
    if (cartPromoCode) {
      setPromoCode(cartPromoCode);
    }
  }, [cartPromoCode, setPromoCode]);

  if (!hydrated) {
    return <main className={styles.container}><div className={styles.loadingState}>Loading checkout...</div></main>;
  }

  const lineItems: CheckoutLineItem[] = items.map((item) => ({
    id: item.productId,
    slug: item.slug,
    sizeLabel: item.variant.label,
    name: item.name,
    price: item.variant.price,
    quantity: item.quantity,
    variant: `${item.variant.label} • ${item.concentration}`,
  }));

  if (lineItems.length === 0 && !completedOrder) {
    return (
      <main className={styles.container}>
        <h1 className={styles.pageTitle}>Checkout</h1>
        <div className={styles.emptyState}>
          <h2>Your Atelier Bag is Empty</h2>
          <p>Add an extrait, pure attar, or curated layering set before continuing to checkout.</p>
          <Link href="/shop" className={styles.emptyLink}>
            Browse Fragrances &amp; Deals
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.container}>
      <h1 className={styles.pageTitle}>Atelier Checkout</h1>
      <CheckoutView items={lineItems} onOrderSuccess={clearCart} />
    </main>
  );
}
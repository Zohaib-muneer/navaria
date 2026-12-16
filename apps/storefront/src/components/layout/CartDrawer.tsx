'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import styles from './CartDrawer.module.css';
import { useCartStore } from '@/store/useCartStore';
import { PRODUCTS, STORE_INFO } from '@/data/products';
import { calculatePaymentTotals } from '@/data/payment-methods';
import ProductImage from '@/components/product/ProductImage';
import { useHydrated } from '@/lib/useHydrated';

export default function CartDrawer() {
  const mounted = useHydrated();
  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState('');

  const {
    items,
    isOpen,
    promoCode,
    closeCart,
    updateQuantity,
    removeItem,
    applyPromoCode,
    clearPromoCode,
    getSubtotal,
    getCompareAtTotal,
    getPromoDiscount,
  } = useCartStore();

  if (!mounted) return null;

  const subtotal = getSubtotal();
  const compareAt = getCompareAtTotal();
  const bundleSavings = Math.max(0, compareAt - subtotal);
  const promoDiscount = getPromoDiscount();
  const paymentTotals = calculatePaymentTotals({
    subtotal,
    promoCode: promoCode ?? undefined,
    method: 'bank_transfer',
  });

  const shippingRemaining = Math.max(0, STORE_INFO.freeShippingThreshold - subtotal);
  const progressPct = Math.min(
    100,
    Math.round((subtotal / STORE_INFO.freeShippingThreshold) * 100),
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMessage(res.message);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            className={styles.drawer}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            aria-label="Shopping Bag"
          >
            <div className={styles.header}>
              <div className={styles.titleGroup}>
                <h2>Your Atelier Bag</h2>
                <span>
                  {items.reduce((acc, i) => acc + i.quantity, 0)} item(s) • Free gift vial over Rs{" "}
                  {STORE_INFO.freeSampleThreshold}
                </span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className={styles.closeBtn}
                aria-label="Close bag"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.progressBox}>
              <p className={styles.progressText}>
                {shippingRemaining === 0
                  ? 'Unlocked: Free Express Delivery + Complimentary 3ml Attar Sample!'
                  : `Add Rs ${shippingRemaining} more for Free Express Delivery (Rs ${STORE_INFO.freeShippingThreshold})`}
              </p>
              <div className={styles.progressTrack}>
                <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className={styles.body}>
              {items.length === 0 ? (
                <div className={styles.emptyState}>
                  <ShoppingBag size={36} color="#1B4332" />
                  <h3>Your Bag is Quiet</h3>
                  <p>
                    Explore our 100% alcohol-free pure attar oils, signature extraits, or save
                    up to 25% on layering bundles.
                  </p>
                  <Link href="/shop?tier=sale" onClick={closeCart} className={styles.shopLink}>
                    Explore Deals &amp; Fragrances
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const image =
                    item.image ?? PRODUCTS.find((product) => product.id === item.productId)?.image;

                  return (
                    <div key={item.key} className={styles.itemCard}>
                      <div className={styles.itemThumb}>
                        {image && <ProductImage image={image} size="sm" />}
                      </div>
                      <div className={styles.itemInfo}>
                        <div className={styles.itemTop}>
                          <div>
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={closeCart}
                              className={styles.itemTitle}
                            >
                              {item.name}
                            </Link>
                            <div className={styles.itemMeta}>
                              {item.variant.label} • {item.concentration}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            className={styles.removeBtn}
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className={styles.itemBottom}>
                          <div className={styles.qtyControl}>
                            <button
                              type="button"
                              className={styles.qtyBtn}
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} />
                            </button>
                            <span className={styles.qtyVal}>{item.quantity}</span>
                            <button
                              type="button"
                              className={styles.qtyBtn}
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <div className={styles.priceGroup}>
                            <span className={styles.priceNow}>
                              Rs {item.variant.price * item.quantity}
                            </span>
                            {item.variant.compareAtPrice && (
                              <span className={styles.priceWas}>
                                Rs {item.variant.compareAtPrice * item.quantity}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className={styles.footer}>
                <form onSubmit={handleApplyPromo} className={styles.promoForm}>
                  <input
                    type="text"
                    placeholder="Promo code (e.g. NAVARIA15)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    className={styles.promoInput}
                  />
                  <button type="submit" className={styles.promoApply}>
                    Apply
                  </button>
                </form>

                {(promoMessage || promoCode) && (
                  <p className={styles.promoMsg}>
                    {promoCode ? `Active Code: ${promoCode} ` : promoMessage}
                    {promoCode && (
                      <button
                        type="button"
                        onClick={() => {
                          clearPromoCode();
                          setPromoMessage('');
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          textDecoration: 'underline',
                          color: 'inherit',
                          marginLeft: 6,
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </p>
                )}

                <div className={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>Rs {subtotal}</span>
                </div>

                {bundleSavings > 0 && (
                  <div className={`${styles.summaryRow} ${styles.savingsRow}`}>
                    <span>Sale &amp; Deal Savings</span>
                    <span>-Rs {bundleSavings}</span>
                  </div>
                )}

                {promoDiscount > 0 && (
                  <div className={`${styles.summaryRow} ${styles.savingsRow}`}>
                    <span>Promo ({promoCode})</span>
                    <span>-Rs {promoDiscount}</span>
                  </div>
                )}

                <div className={styles.summaryRow}>
                  <span>Shipping</span>
                  <span>{paymentTotals.shipping === 0 ? 'Complimentary' : `Rs ${paymentTotals.shipping}`}</span>
                </div>

                <div className={styles.totalRow}>
                  <span>Total</span>
                  <span>Rs {paymentTotals.total}</span>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className={styles.checkoutBtn}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    textDecoration: 'none',
                  }}
                >
                  <span>Proceed to Payment &amp; Checkout</span>
                  <ArrowRight size={16} />
                </Link>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '10px',
                    fontSize: '0.78rem',
                  }}
                >
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    style={{ color: 'inherit', textDecoration: 'underline' }}
                  >
                    Continue Shopping
                  </Link>
                  <Link
                    href="/shop?tier=sale"
                    onClick={closeCart}
                    style={{ color: 'inherit', textDecoration: 'underline' }}
                  >
                    View Bundle Deals
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
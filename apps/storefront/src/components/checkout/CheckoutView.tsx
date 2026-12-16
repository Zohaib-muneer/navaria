'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { calculatePaymentTotals } from '@/data/payment-methods';
import {
  checkoutRequestSchema,
  type OrderConfirmation,
  type PaymentDetails,
  type ShippingAddress,
} from '@/lib/payment-schemas';
import { usePaymentStore } from '@/store/usePaymentStore';
import OrderSummary, { type CheckoutLineItem } from './OrderSummary';
import PaymentMethodSelector from './PaymentMethodSelector';
import styles from './CheckoutView.module.css';

interface CheckoutViewProps {
  items: CheckoutLineItem[];
  onOrderSuccess?: () => void;
}

export default function CheckoutView({ items, onOrderSuccess }: CheckoutViewProps) {
  const {
    selectedMethod,
    promoCode,
    bankTransfer,
    codInstructions,
    completedOrder,
    setProcessing,
    setError,
    setCompletedOrder,
    resetPayment,
  } = usePaymentStore();

  const [shipping, setShipping] = useState<ShippingAddress>({
    fullName: '',
    email: '',
    phone: '',
    addressLine1: '',
    city: '',
    postalCode: '',
    country: 'Pakistan',
  });

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { total } = calculatePaymentTotals({
    subtotal,
    promoCode,
    method: selectedMethod,
  });

  const buildPaymentDetails = (): PaymentDetails => {
    switch (selectedMethod) {
      case 'bank_transfer':
        return {
          method: 'bank_transfer',
          senderAccountTitle: bankTransfer.senderAccountTitle,
          referenceNumber: bankTransfer.referenceNumber,
        };
      case 'cod':
        return {
          method: 'cod',
          deliveryInstructions: codInstructions || undefined,
        };
    }
  };

  const handleSubmitOrder = async () => {
    setError(null);

    const payload = {
      items,
      shipping,
      payment: buildPaymentDetails(),
      promoCode: promoCode || undefined,
    };

    const parsed = checkoutRequestSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your checkout details.');
      return;
    }

    try {
      setProcessing(true);
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Payment could not be processed.');
        return;
      }

      setCompletedOrder(data as OrderConfirmation);
      onOrderSuccess?.();
    } catch {
      setError('Network error while processing payment. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (completedOrder) {
    return (
      <div className={styles.confirmationCard}>
        <CheckCircle2 size={42} />
        <h1 className={styles.confirmTitle}>Order Confirmed</h1>
        <p className={styles.confirmSub}>{completedOrder.message}</p>
        <div className={styles.confirmMeta}>
          <span>Order ID: <strong>{completedOrder.orderId}</strong></span>
          <span>Method: <strong>{completedOrder.method.replace('_', ' ').toUpperCase()}</strong></span>
          <span>Total Charged: <strong>Rs {completedOrder.total.toFixed(2)}</strong></span>
          {completedOrder.freeGiftIncluded && (
            <span>Bonus: <strong>Free 3ml Attar Vial Included</strong></span>
          )}
        </div>
        <Link href="/shop" onClick={resetPayment} className={styles.continueBtn}>
          Continue Exploring Fragrances
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      <div className={styles.leftCol}>
        <section className={styles.shippingSection}>
          <h2 className={styles.heading}>Shipping Details</h2>
          <div className={styles.grid}>
            <input
              type="text"
              className={styles.input}
              placeholder="Full Name"
              value={shipping.fullName}
              onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
            />
            <input
              type="email"
              className={styles.input}
              placeholder="Email Address"
              value={shipping.email}
              onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
            />
            <input
              type="tel"
              className={styles.input}
              placeholder="Phone Number"
              value={shipping.phone}
              onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
            />
            <input
              type="text"
              className={styles.input}
              placeholder="Country"
              value={shipping.country}
              onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
            />
            <input
              type="text"
              className={`${styles.input} ${styles.full}`}
              placeholder="Street Address"
              value={shipping.addressLine1}
              onChange={(e) => setShipping({ ...shipping, addressLine1: e.target.value })}
            />
            <input
              type="text"
              className={styles.input}
              placeholder="City"
              value={shipping.city}
              onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
            />
            <input
              type="text"
              className={styles.input}
              placeholder="Postal Code"
              value={shipping.postalCode}
              onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
            />
          </div>
        </section>

        <PaymentMethodSelector orderTotal={total} />
      </div>

      <div className={styles.rightCol}>
        <OrderSummary items={items} onSubmitOrder={handleSubmitOrder} />
      </div>
    </div>
  );
}
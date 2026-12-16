'use client';

import { useEffect, useState } from 'react';
import { z } from 'zod';
import {
  Banknote,
  Check,
  Copy,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import {
  BANK_TRANSFER_INFO,
  PAYMENT_METHODS,
  type PaymentMethodConfig,
} from '@/data/payment-methods';
import type { PaymentMethodType } from '@/lib/payment-schemas';
import { usePaymentStore } from '@/store/usePaymentStore';
import styles from './PaymentMethodSelector.module.css';

const PaymentConfigSchema = z.object({
  settings: z
    .object({
      paymentMethods: z.array(
        z.object({
          id: z.enum(['bank_transfer', 'cod']),
          label: z.string(),
          subtitle: z.string(),
          badge: z.string().optional(),
          feeAmount: z.number(),
          maxOrderTotal: z.number().optional(),
          enabled: z.boolean(),
        }),
      ),
    })
    .nullable(),
});

interface PaymentMethodSelectorProps {
  orderTotal: number;
}

function renderMethodIcon(method: PaymentMethodType) {
  switch (method) {
    case 'bank_transfer':
      return <Landmark size={18} />;
    case 'cod':
      return <Banknote size={18} />;
  }
}

export default function PaymentMethodSelector({ orderTotal }: PaymentMethodSelectorProps) {
  const [copiedIban, setCopiedIban] = useState(false);
  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethodConfig[]>(PAYMENT_METHODS);
  const [configError, setConfigError] = useState<string | null>(null);

  const {
    selectedMethod,
    bankTransfer,
    codInstructions,
    setSelectedMethod,
    updateBankTransfer,
    setCodInstructions,
  } = usePaymentStore();

  useEffect(() => {
    let active = true;
    void fetch('/api/storefront/config')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Store configuration unavailable (${response.status}).`);
        return PaymentConfigSchema.parse(await response.json());
      })
      .then((config) => {
        if (active && config.settings) {
          setPaymentMethods(config.settings.paymentMethods);
          setConfigError(null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setConfigError(
            error instanceof Error ? error.message : 'Store configuration unavailable.',
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopyIban = async () => {
    await navigator.clipboard.writeText(BANK_TRANSFER_INFO.iban);
    setCopiedIban(true);
    setTimeout(() => setCopiedIban(false), 1800);
  };

  return (
    <section className={styles.wrapper} aria-label="Payment Methods">
      <div className={styles.sectionHeader}>
        <h2 className={styles.heading}>Payment Method</h2>
        <span className={styles.secureTag}>
          <ShieldCheck size={14} /> 256-bit Encrypted
        </span>
      </div>

      <div className={styles.list}>
        {paymentMethods.filter((m) => m.enabled).map((method) => {
          const isSelected = selectedMethod === method.id;
          const isDisabledByCap =
            typeof method.maxOrderTotal === 'number' && orderTotal > method.maxOrderTotal;

          return (
            <div
              key={method.id}
              className={`${styles.optionCard} ${isSelected ? styles.selected : ''} ${
                isDisabledByCap ? styles.disabled : ''
              }`}
            >
              <button
                type="button"
                disabled={isDisabledByCap}
                className={styles.optionHeader}
                onClick={() => setSelectedMethod(method.id)}
                aria-expanded={isSelected}
              >
                <div className={styles.optionLeft}>
                  <span className={styles.radio} aria-hidden="true">
                    {isSelected && <span className={styles.radioDot} />}
                  </span>
                  <span className={styles.iconBox}>{renderMethodIcon(method.id)}</span>
                  <div>
                    <div className={styles.titleRow}>
                      <span className={styles.title}>{method.label}</span>
                      {method.badge && <span className={styles.badge}>{method.badge}</span>}
                    </div>
                    <p className={styles.subtitle}>
                      {isDisabledByCap
                        ? `Unavailable for orders above Rs ${method.maxOrderTotal}`
                        : method.subtitle}
                    </p>
                  </div>
                </div>
              </button>

              {isSelected && !isDisabledByCap && (
                <div className={styles.panel}>
                  {method.id === 'bank_transfer' && (
                    <div className={styles.stack}>
                      <div className={styles.bankBox}>
                        <div>
                          <strong>{BANK_TRANSFER_INFO.bankName}</strong>
                          <p className={styles.helperText}>{BANK_TRANSFER_INFO.accountTitle}</p>
                          <p className={styles.ibanText}>IBAN: {BANK_TRANSFER_INFO.iban}</p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyIban}
                          className={styles.copyBtn}
                        >
                          {copiedIban ? <Check size={14} /> : <Copy size={14} />}
                          {copiedIban ? 'Copied' : 'Copy IBAN'}
                        </button>
                      </div>

                      <div className={styles.grid}>
                        <div>
                          <label className={styles.label}>Sender Account Title</label>
                          <input
                            type="text"
                            className={styles.input}
                            placeholder="Your Bank Account Name"
                            value={bankTransfer.senderAccountTitle}
                            onChange={(e) =>
                              updateBankTransfer({ senderAccountTitle: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label className={styles.label}>Transfer Reference / TID</label>
                          <input
                            type="text"
                            className={styles.input}
                            placeholder="TRX-994821"
                            value={bankTransfer.referenceNumber}
                            onChange={(e) =>
                              updateBankTransfer({ referenceNumber: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {method.id === 'cod' && (
                    <div className={styles.stack}>
                      <p className={styles.helperText}>
                        A Rs 5 courier handling fee applies to Cash on Delivery orders.
                      </p>
                      <div>
                        <label className={styles.label}>Delivery Note (Optional)</label>
                        <input
                          type="text"
                          className={styles.input}
                          placeholder="Call before arrival / leave with reception"
                          value={codInstructions}
                          onChange={(e) => setCodInstructions(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {configError && <p className={styles.helperText}>{configError}</p>}
    </section>
  );
}
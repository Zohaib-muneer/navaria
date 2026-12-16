'use client';

import { create } from 'zustand';
import type { OrderConfirmation, PaymentMethodType } from '@/lib/payment-schemas';

interface PaymentState {
  selectedMethod: PaymentMethodType;
  promoCode: string;
  isProcessing: boolean;
  error: string | null;
  completedOrder: OrderConfirmation | null;

  bankTransfer: {
    senderAccountTitle: string;
    referenceNumber: string;
  };
  codInstructions: string;

  setSelectedMethod: (method: PaymentMethodType) => void;
  setPromoCode: (code: string) => void;
  updateBankTransfer: (patch: Partial<PaymentState['bankTransfer']>) => void;
  setCodInstructions: (text: string) => void;
  setProcessing: (value: boolean) => void;
  setError: (error: string | null) => void;
  setCompletedOrder: (order: OrderConfirmation | null) => void;
  resetPayment: () => void;
}

const initialState = {
  selectedMethod: 'bank_transfer' as PaymentMethodType,
  promoCode: '',
  isProcessing: false,
  error: null,
  completedOrder: null,
  bankTransfer: {
    senderAccountTitle: '',
    referenceNumber: '',
  },
  codInstructions: '',
};

export const usePaymentStore = create<PaymentState>((set) => ({
  ...initialState,
  setSelectedMethod: (selectedMethod) => set({ selectedMethod, error: null }),
  setPromoCode: (promoCode) => set({ promoCode: promoCode.toUpperCase() }),
  updateBankTransfer: (patch) =>
    set((s) => ({ bankTransfer: { ...s.bankTransfer, ...patch } })),
  setCodInstructions: (codInstructions) => set({ codInstructions }),
  setProcessing: (isProcessing) => set({ isProcessing }),
  setError: (error) => set({ error }),
  setCompletedOrder: (completedOrder) => set({ completedOrder }),
  resetPayment: () => set(initialState),
}));
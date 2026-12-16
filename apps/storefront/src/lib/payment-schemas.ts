import { z } from 'zod';

export const paymentMethodTypeSchema = z.enum(['bank_transfer', 'cod']);

export type PaymentMethodType = z.infer<typeof paymentMethodTypeSchema>;

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(7, 'Valid phone number is required'),
  addressLine1: z.string().trim().min(4, 'Street address is required'),
  city: z.string().trim().min(2, 'City is required'),
  postalCode: z.string().trim().min(3, 'Postal code is required'),
  country: z.string().trim().min(2, 'Country is required'),
});

export type ShippingAddress = z.infer<typeof shippingAddressSchema>;

export const paymentDetailsSchema = z.discriminatedUnion('method', [
  z.object({
    method: z.literal('bank_transfer'),
    senderAccountTitle: z.string().trim().min(2, 'Account title is required'),
    referenceNumber: z.string().trim().min(4, 'Transaction reference ID is required'),
  }),
  z.object({
    method: z.literal('cod'),
    deliveryInstructions: z.string().trim().max(240).optional(),
  }),
]);

export type PaymentDetails = z.infer<typeof paymentDetailsSchema>;

export const checkoutItemSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1).optional(),
  sizeLabel: z.string().min(1).optional(),
  name: z.string().min(1),
  price: z.number().nonnegative(),
  quantity: z.number().int().positive(),
  variant: z.string().optional(),
});

export const checkoutRequestSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, 'Your bag is empty'),
  shipping: shippingAddressSchema,
  payment: paymentDetailsSchema,
  promoCode: z.string().trim().optional(),
});

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export interface OrderConfirmation {
  orderId: string;
  status: 'paid' | 'pending_verification' | 'cod_confirmed';
  method: PaymentMethodType;
  total: number;
  discount: number;
  freeGiftIncluded: boolean;
  createdAt: string;
  message: string;
}
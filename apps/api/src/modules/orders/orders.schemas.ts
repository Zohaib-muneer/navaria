import { z } from "zod";

export const CheckoutSchema = z.object({
  customerName: z.string().trim().min(2),
  customerEmail: z.string().trim().email(),
  paymentMethod: z.enum(["bank_transfer", "cod"]),
  paymentReference: z.string().trim().optional(),
  paymentInstructions: z.string().trim().max(240).optional(),
  shippingCity: z.string().trim().min(2),
  shippingLine1: z.string().trim().min(3),
  shippingPhone: z.string().trim().min(6),
  shippingPostalCode: z.string().trim().min(2),
  shippingCountry: z.string().trim().min(2),
  promoCode: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        slug: z.string().min(1),
        sizeLabel: z.string().min(1).optional(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, "Cart cannot be empty"),
});
export type CheckoutDto = z.infer<typeof CheckoutSchema>;
import { NextResponse } from "next/server";
import { z } from "zod";
import { PRODUCTS } from "@/data/products";
import { requestBackend } from "@/lib/backend-api";
import {
  checkoutRequestSchema,
  type OrderConfirmation,
} from "@/lib/payment-schemas";

const CheckoutResponseSchema = z.object({
  order: z.object({
    id: z.string(),
    orderNumber: z.string(),
    subtotal: z.number(),
    discount: z.number(),
    total: z.number(),
  }),
});

export async function POST(request: Request) {
  const parsed = checkoutRequestSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid checkout payload" },
      { status: 400 }
    );
  }

  const items = parsed.data.items.map((item) => {
    const product = PRODUCTS.find(
      (candidate) =>
        candidate.slug === item.slug ||
        candidate.id === item.id ||
        candidate.slug === item.id ||
        candidate.name === item.name
    );
    const variant = item.sizeLabel
      ? product?.variants.find((candidate) => candidate.label === item.sizeLabel)
      : product?.variants.find(
      (candidate) =>
        item.variant?.startsWith(candidate.label) ||
        item.variant === candidate.volume
      );
    return item.slug && item.sizeLabel
      ? {
          slug: item.slug,
          sizeLabel: item.sizeLabel,
          quantity: item.quantity,
        }
      : product && variant
      ? {
          slug: product.slug,
          sizeLabel: variant.label,
          quantity: item.quantity,
        }
      : null;
  });
  if (items.some((item) => item === null)) {
    return NextResponse.json(
      { error: "A cart product or selected size is no longer available." },
      { status: 409 }
    );
  }

  const { shipping, payment, promoCode } = parsed.data;
  const paymentReference =
    payment.method === "bank_transfer" ? payment.referenceNumber : undefined;
  const paymentInstructions =
    payment.method === "cod" ? payment.deliveryInstructions : undefined;

  try {
    const upstream = await requestBackend(request, "/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        customerName: shipping.fullName,
        customerEmail: shipping.email,
        paymentMethod: payment.method,
        paymentReference,
        paymentInstructions,
        shippingCity: shipping.city,
        shippingLine1: shipping.addressLine1,
        shippingPhone: shipping.phone,
        shippingPostalCode: shipping.postalCode,
        shippingCountry: shipping.country,
        promoCode,
      }),
    });
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      const error =
        typeof payload === "object" &&
        payload !== null &&
        "message" in payload &&
        typeof payload.message === "string"
          ? payload.message
          : "The backend could not create this order.";
      return NextResponse.json({ error }, { status: upstream.status });
    }

    const { order } = CheckoutResponseSchema.parse(payload);
    const confirmation: OrderConfirmation = {
      orderId: order.orderNumber || order.id,
      status:
        payment.method === "cod" ? "cod_confirmed" : "pending_verification",
      method: payment.method,
      total: order.total,
      discount: order.discount,
      freeGiftIncluded: order.subtotal - order.discount >= 110,
      createdAt: new Date().toISOString(),
      message:
        payment.method === "cod"
          ? "Cash on Delivery order confirmed. Please have cash ready on arrival."
          : `Bank transfer reference ${payment.referenceNumber} recorded. Dispatch starts once verified.`,
    };

    return NextResponse.json(confirmation, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown backend connection error.";
    return NextResponse.json(
      { error: "Checkout API is unavailable.", details: message },
      { status: 503 }
    );
  }
}

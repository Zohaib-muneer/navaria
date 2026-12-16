import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { PRODUCTS } from "@/data/products";
import { ProductSchema, type Product } from "@/lib/schemas";
import {
  PublicUserSchema,
  UserOrderSchema,
  type PublicUser,
  type UserOrder,
} from "@/lib/user-schemas";

export const BACKEND_SESSION_COOKIE = "navaria_api_session";

const BackendAddressSchema = z.object({
  id: z.string(),
  label: z.string(),
  recipientName: z.string(),
  phone: z.string(),
  line1: z.string(),
  line2: z.string().nullable().optional(),
  city: z.string(),
  postalCode: z.string(),
  country: z.string(),
  isDefault: z.boolean(),
});

const BackendUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string().nullable().optional(),
  role: z.enum(["customer", "vip", "admin"]),
  preferredFamilies: z.array(z.string()).optional().default([]),
  concentrationPreference: z.string().nullable().optional(),
  signatureNotes: z.string().nullable().optional(),
  createdAt: z.union([z.string(), z.date()]),
  addresses: z.array(BackendAddressSchema).optional().default([]),
  wishlistSlugs: z.array(z.string()).optional(),
  wishlist: z
    .array(z.object({ product: z.object({ slug: z.string() }) }))
    .optional()
    .default([]),
});

const BackendOrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  userId: z.string().nullable(),
  status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]),
  items: z.array(
    z.object({
      slug: z.string(),
      title: z.string(),
      imageUrl: z.string(),
      sizeLabel: z.string(),
      quantity: z.number(),
      unitPrice: z.number(),
    })
  ),
  subtotal: z.number(),
  shipping: z.number(),
  discount: z.number().optional(),
  total: z.number(),
  paymentMethod: z.string(),
  shippingCity: z.string(),
  shippingLine1: z.string().optional(),
  shippingPhone: z.string().optional(),
  shippingPostalCode: z.string().optional(),
  shippingCountry: z.string().optional(),
  paymentReference: z.string().nullable().optional(),
  customerName: z.string().optional(),
  customerEmail: z.string().optional(),
  promoCode: z.string().nullable().optional(),
  createdAt: z.union([z.string(), z.date()]),
});

const BackendProductSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string(),
  description: z.string(),
  concentration: z.string(),
  scentFamily: z.string(),
  topNotes: z.array(z.string()),
  heartNotes: z.array(z.string()),
  baseNotes: z.array(z.string()),
  longevityHours: z.number(),
  sillage: z.string(),
  imageUrl: z.string(),
  stockMl: z.number(),
  isActive: z.boolean(),
  storefrontData: z.record(z.string(), z.unknown()).nullable().optional(),
  variants: z.array(
    z.object({
      id: z.string(),
      sizeLabel: z.string(),
      volumeMl: z.number(),
      price: z.number(),
      compareAtPrice: z.number().nullable().optional(),
      isDefault: z.boolean(),
    })
  ),
});

const BackendStorefrontDataSchema = z.object({
  category: ProductSchema.shape.category.optional(),
  pricingTier: ProductSchema.shape.pricingTier.optional(),
  dealTag: z.string().nullable().optional(),
  oilBase: z.string().nullable().optional(),
  alcoholFree: z.boolean().optional(),
  craftStory: z.string().optional(),
  layeringTip: z.string().optional(),
  pairedSlug: z.string().nullable().optional(),
  rating: z.number().optional(),
  reviewCount: z.number().optional(),
  longevityScore: z.number().optional(),
  sillageScore: z.number().optional(),
  seasonality: z.array(z.string()).optional(),
  occasions: z.array(z.string()).optional(),
  imageAlt: z.string().optional(),
  imageCredit: z.string().nullable().optional(),
  featured: z.boolean().optional(),
  bestseller: z.boolean().optional(),
  variants: z
    .array(
      z.object({
        label: z.string(),
        volume: z.string(),
        inStock: z.boolean(),
      })
    )
    .optional(),
});

function getBackendOrigin(): string {
  const origin = process.env.NAVARIA_API_URL ?? "http://localhost:4000";
  return origin.replace(/\/+$/, "");
}

function getCookieValue(header: string | null, name: string): string | undefined {
  return header
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

export async function requestBackend(
  request: Request,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = getCookieValue(
    request.headers.get("cookie"),
    BACKEND_SESSION_COOKIE
  );
  if (token) headers.set("Authorization", `Bearer ${token}`);

  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = new URL(path, `${getBackendOrigin()}/`);
  targetUrl.search = incomingUrl.search;

  return fetch(targetUrl, {
    ...init,
    headers,
    cache: "no-store",
  });
}

export async function proxyBackendRequest(
  request: Request,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  try {
    const upstream = await requestBackend(request, path, init);
    const body = await upstream.arrayBuffer();
    const headers = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    return new Response(body, { status: upstream.status, headers });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown backend connection error.";
    return NextResponse.json(
      { error: "Backend API is unavailable.", details: message },
      { status: 503 }
    );
  }
}

export async function forwardBackendRequest(
  request: Request,
  path: string
): Promise<Response> {
  const method = request.method.toUpperCase();
  const body =
    method === "GET" || method === "HEAD" ? undefined : await request.text();
  return proxyBackendRequest(request, path, { method, body });
}

export function normalizeBackendUser(user: unknown): PublicUser {
  const backendUser = BackendUserSchema.parse(user);
  return PublicUserSchema.parse({
    id: backendUser.id,
    name: backendUser.name,
    email: backendUser.email,
    phone: backendUser.phone ?? undefined,
    role: backendUser.role,
    preferredFamilies: backendUser.preferredFamilies.filter((family) =>
      PublicUserSchema.shape.preferredFamilies.element.safeParse(family).success
    ),
    concentrationPreference: backendUser.concentrationPreference ?? undefined,
    signatureNotes: backendUser.signatureNotes ?? undefined,
    wishlistSlugs:
      backendUser.wishlistSlugs ??
      backendUser.wishlist.map((item) => item.product.slug),
    addresses: backendUser.addresses.map((address) => ({
      ...address,
      line2: address.line2 ?? undefined,
    })),
    createdAt:
      backendUser.createdAt instanceof Date
        ? backendUser.createdAt.toISOString()
        : backendUser.createdAt,
  });
}

export function normalizeBackendOrder(order: unknown): UserOrder {
  const backendOrder = BackendOrderSchema.parse(order);
  const createdAt =
    backendOrder.createdAt instanceof Date
      ? backendOrder.createdAt.toISOString()
      : backendOrder.createdAt;
  return UserOrderSchema.parse({
    id: backendOrder.id,
    orderNumber: backendOrder.orderNumber,
    userId: backendOrder.userId ?? "",
    status: backendOrder.status,
    items: backendOrder.items.map((item) => ({
      slug: item.slug,
      title: item.title,
      image: item.imageUrl,
      size: item.sizeLabel,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
    subtotal: backendOrder.subtotal,
    shipping: backendOrder.shipping,
    total: backendOrder.total,
    paymentMethod: backendOrder.paymentMethod,
    shippingCity: backendOrder.shippingCity,
    createdAt,
    customerName: backendOrder.customerName,
    customerEmail: backendOrder.customerEmail,
    shippingAddress: backendOrder.shippingLine1
      ? {
          fullName: backendOrder.customerName ?? "",
          email: backendOrder.customerEmail ?? "",
          phone: backendOrder.shippingPhone ?? "",
          addressLine1: backendOrder.shippingLine1,
          city: backendOrder.shippingCity,
          postalCode: backendOrder.shippingPostalCode ?? "",
          country: backendOrder.shippingCountry ?? "",
        }
      : undefined,
    promoCode: backendOrder.promoCode ?? undefined,
    discount: backendOrder.discount ?? 0,
    paymentReference: backendOrder.paymentReference ?? undefined,
  });
}

export function normalizeBackendProduct(product: unknown): Product {
  const backendProduct = BackendProductSchema.parse(product);
  const fallback = PRODUCTS.find((item) => item.slug === backendProduct.slug);
  const storefrontData = BackendStorefrontDataSchema.safeParse(
    backendProduct.storefrontData
  );
  const metadata = storefrontData.success ? storefrontData.data : undefined;
  const scentFamily =
    fallback?.scentFamily ??
    (backendProduct.scentFamily.toLowerCase().includes("oud")
      ? "Oud & Resin"
      : backendProduct.scentFamily.toLowerCase().includes("rose")
        ? "Velvet Floral"
        : backendProduct.scentFamily.toLowerCase().includes("citrus")
          ? "Botanical Citrus"
          : backendProduct.scentFamily.toLowerCase().includes("amber")
            ? "Spiced Amber"
            : "Green Moss & Vetiver");
  const variants = backendProduct.variants.map((variant, index) => {
    const localVariant = fallback?.variants.find(
      (candidate) => candidate.label === variant.sizeLabel
    );
    const storedVariant = metadata?.variants?.find(
      (candidate) => candidate.label === variant.sizeLabel
    );
    return {
      id: variant.id || localVariant?.id || `variant-${index + 1}`,
      label: variant.sizeLabel,
      volume: storedVariant?.volume ?? localVariant?.volume ?? `${variant.volumeMl}ml`,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice ?? localVariant?.compareAtPrice,
      inStock: Boolean(
        backendProduct.stockMl > 0 &&
          backendProduct.isActive &&
          (storedVariant?.inStock ?? true)
      ),
    };
  });

  return ProductSchema.parse({
    ...fallback,
    id: fallback?.id ?? backendProduct.id,
    slug: backendProduct.slug,
    name: backendProduct.title,
    subtitle: backendProduct.subtitle,
    category:
      metadata?.category ??
      fallback?.category ??
      (backendProduct.concentration.toLowerCase().includes("oil")
        ? "oil"
        : "fragrance"),
    pricingTier: metadata?.pricingTier ?? fallback?.pricingTier ?? "regular",
    dealTag:
      metadata && "dealTag" in metadata
        ? metadata.dealTag ?? undefined
        : fallback?.dealTag,
    scentFamily,
    concentration: backendProduct.concentration,
    oilBase:
      metadata && "oilBase" in metadata
        ? metadata.oilBase ?? undefined
        : fallback?.oilBase,
    alcoholFree: metadata?.alcoholFree ??
      fallback?.alcoholFree ??
      backendProduct.concentration.toLowerCase().includes("oil"),
    description: backendProduct.description,
    craftStory: metadata?.craftStory ?? fallback?.craftStory ?? "",
    layeringTip: metadata?.layeringTip ?? fallback?.layeringTip ?? "",
    pairedSlug:
      metadata && "pairedSlug" in metadata
        ? metadata.pairedSlug ?? undefined
        : fallback?.pairedSlug,
    rating: metadata?.rating ?? fallback?.rating ?? 5,
    reviewCount: metadata?.reviewCount ?? fallback?.reviewCount ?? 0,
    longevityHours: Math.max(
      1,
      Math.min(36, Math.round(backendProduct.longevityHours))
    ),
    longevityScore: metadata?.longevityScore ?? fallback?.longevityScore ?? 8,
    sillageScore: metadata?.sillageScore ?? fallback?.sillageScore ?? 8,
    seasonality: metadata?.seasonality ?? fallback?.seasonality ?? [],
    occasions: metadata?.occasions ?? fallback?.occasions ?? [],
    notes: {
      top: backendProduct.topNotes.length
        ? backendProduct.topNotes
        : (fallback?.notes.top ?? ["Fresh botanicals"]),
      heart: backendProduct.heartNotes.length
        ? backendProduct.heartNotes
        : (fallback?.notes.heart ?? ["Botanical heart"]),
      base: backendProduct.baseNotes.length
        ? backendProduct.baseNotes
        : (fallback?.notes.base ?? ["Soft woods"]),
    },
    variants:
      variants.length > 0
        ? variants
        : (fallback?.variants ?? []),
    image: {
      src: backendProduct.imageUrl,
      alt:
        metadata?.imageAlt ??
        fallback?.image.alt ??
        `Photograph of ${backendProduct.title}.`,
      credit:
        metadata && "imageCredit" in metadata
          ? metadata.imageCredit ?? undefined
          : fallback?.image.credit,
    },
    featured: metadata?.featured ?? fallback?.featured ?? false,
    bestseller: metadata?.bestseller ?? fallback?.bestseller ?? false,
  });
}

export function toBackendProductPayload(product: Product, stockMl = 1000) {
  return {
    slug: product.slug,
    title: product.name,
    subtitle: product.subtitle,
    description: product.description,
    category: product.category,
    pricingTier: product.pricingTier,
    dealTag: product.dealTag,
    concentration: product.concentration,
    scentFamily: product.scentFamily,
    oilBase: product.oilBase,
    alcoholFree: product.alcoholFree,
    craftStory: product.craftStory,
    layeringTip: product.layeringTip,
    pairedSlug: product.pairedSlug,
    rating: product.rating,
    reviewCount: product.reviewCount,
    longevityScore: product.longevityScore,
    sillageScore: product.sillageScore,
    seasonality: product.seasonality,
    occasions: product.occasions,
    topNotes: product.notes.top,
    heartNotes: product.notes.heart,
    baseNotes: product.notes.base,
    longevityHours: product.longevityHours,
    sillage: `${product.sillageScore}/10`,
    imageUrl: product.image.src,
    imageAlt: product.image.alt,
    imageCredit: product.image.credit,
    featured: product.featured,
    bestseller: product.bestseller,
    stockMl,
    variants: product.variants.map((variant) => ({
      label: variant.label,
      volume: variant.volume,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice,
      inStock: variant.inStock,
    })),
  };
}

export async function getServerBackendProducts(): Promise<Product[]> {
  const response = await requestBackendFromServer("/api/products");
  if (!response.ok) {
    throw new Error(`Backend catalog request failed (${response.status}).`);
  }
  const result = z
    .object({ products: z.array(z.unknown()) })
    .parse(await response.json());
  return result.products.map(normalizeBackendProduct);
}

export function attachBackendSessionCookie(
  response: NextResponse,
  token: string
): void {
  response.cookies.set(BACKEND_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export function clearBackendSessionCookie(response: NextResponse): void {
  response.cookies.set(BACKEND_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

async function requestBackendFromServer(path: string): Promise<Response> {
  const token = (await cookies()).get(BACKEND_SESSION_COOKIE)?.value;
  const headers = new Headers({ Accept: "application/json" });
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(new URL(path, `${getBackendOrigin()}/`), {
    headers,
    cache: "no-store",
  });
}

export async function getServerBackendUser(): Promise<PublicUser | null> {
  const response = await requestBackendFromServer("/api/account/profile");
  if (response.status === 401 || response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Backend profile request failed (${response.status}).`);
  }
  const result = z.object({ user: z.unknown() }).parse(await response.json());
  return normalizeBackendUser(result.user);
}

export async function getServerBackendOrders(): Promise<UserOrder[]> {
  const response = await requestBackendFromServer("/api/account/orders");
  if (!response.ok) {
    throw new Error(`Backend order request failed (${response.status}).`);
  }
  const result = z
    .object({ orders: z.array(z.unknown()) })
    .parse(await response.json());
  return result.orders.map(normalizeBackendOrder);
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import {
  normalizeBackendProduct,
  requestBackend,
  toBackendProductPayload,
} from "@/lib/backend-api";
import { ProductSchema, type Product } from "@/lib/schemas";

const BackendProductListSchema = z.object({
  products: z.array(z.unknown()),
});

async function getBackendProducts(request: Request) {
  const response = await requestBackend(request, "/api/admin/products");
  const payload: unknown = await response.json();
  if (!response.ok) {
    return {
      response: NextResponse.json(payload, { status: response.status }),
      products: null,
    };
  }
  const result = BackendProductListSchema.parse(payload);
  return {
    response: null,
    products: result.products.map((product) => ({
      raw: product,
      normalized: normalizeBackendProduct(product),
    })),
  };
}

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const result = await getBackendProducts(request);
    if (result.response) return result.response;
    return NextResponse.json({
      products: result.products?.map((product) => product.normalized) ?? [],
    });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to load products from the backend API.", details },
      { status: 503 }
    );
  }
}

async function saveProduct(request: Request, product: Product, method: "POST" | "PATCH") {
  const current = method === "PATCH" ? await getBackendProducts(request) : null;
  if (current?.response) return current.response;
  const currentProduct = current?.products?.find(
    (item) => item.normalized.slug === product.slug
  );
  const rawCurrent =
    currentProduct?.raw && typeof currentProduct.raw === "object"
      ? (currentProduct.raw as { stockMl?: unknown })
      : undefined;
  const oldStock =
    typeof rawCurrent?.stockMl === "number" ? rawCurrent.stockMl : 0;
  const availableVolume = product.variants.reduce(
    (sum, variant) => sum + Number.parseInt(variant.volume, 10),
    0
  );
  const stockMl = product.variants.some((variant) => variant.inStock)
    ? Math.max(oldStock, availableVolume, method === "POST" ? 1000 : 0)
    : 0;
  return requestBackend(request, "/api/admin/products", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toBackendProductPayload(product, stockMl)),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const parsed = ProductSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product details" },
      { status: 400 }
    );
  }

  try {
    const upstream = await saveProduct(request, parsed.data, "POST");
    const payload = await upstream.json();
    return NextResponse.json(payload, { status: upstream.status });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to save product through the backend API.", details },
      { status: 503 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const body: unknown = await request.json().catch(() => null);
  const parsedBody = z
    .object({
      slug: z.string().min(1),
      updates: ProductSchema.partial(),
    })
    .safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: parsedBody.error.issues[0]?.message ?? "Invalid product updates" },
      { status: 400 }
    );
  }

  try {
    const result = await getBackendProducts(request);
    if (result.response) return result.response;
    const currentProduct = result.products?.find(
      (item) => item.normalized.slug === parsedBody.data.slug
    );
    if (!currentProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const product = ProductSchema.parse({
      ...currentProduct.normalized,
      ...parsedBody.data.updates,
      id: currentProduct.normalized.id,
      slug: currentProduct.normalized.slug,
      notes: {
        ...currentProduct.normalized.notes,
        ...parsedBody.data.updates.notes,
      },
    });
    const upstream = await saveProduct(request, product, "PATCH");
    const payload = await upstream.json();
    return NextResponse.json(payload, { status: upstream.status });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to update product through the backend API.", details },
      { status: 503 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const body = z
    .object({ slug: z.string().min(2) })
    .safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: body.error.issues[0]?.message ?? "slug is required" },
      { status: 400 }
    );
  }

  try {
    const upstream = await requestBackend(request, "/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body.data),
    });
    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: {
        "content-type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to delete product through the backend API.", details },
      { status: 503 }
    );
  }
}

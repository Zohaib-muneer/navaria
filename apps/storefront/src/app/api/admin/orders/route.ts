import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeBackendOrder, requestBackend } from "@/lib/backend-api";

const BackendOrdersSchema = z.object({ orders: z.array(z.unknown()) });

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const upstream = await requestBackend(request, "/api/admin/orders");
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }
    const result = BackendOrdersSchema.parse(payload);
    return NextResponse.json({
      orders: result.orders.map(normalizeBackendOrder),
    });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to load orders from the backend API.", details },
      { status: 503 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const body = z
    .object({
      orderId: z.string().min(1),
      status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]),
    })
    .safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: body.error.issues[0]?.message ?? "Invalid order status update" },
      { status: 400 }
    );
  }

  try {
    const upstream = await requestBackend(request, "/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body.data),
    });
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }
    const result = z.object({ order: z.unknown() }).parse(payload);
    return NextResponse.json({
      order: normalizeBackendOrder(result.order),
    });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to update order through the backend API.", details },
      { status: 503 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const body = z
    .object({ orderId: z.string().min(1) })
    .safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: body.error.issues[0]?.message ?? "orderId is required" },
      { status: 400 }
    );
  }

  try {
    const upstream = await requestBackend(request, "/api/admin/orders", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body.data),
    });
    const payload: unknown = await upstream.json();
    return NextResponse.json(payload, { status: upstream.status });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to delete order through the backend API.", details },
      { status: 503 }
    );
  }
}

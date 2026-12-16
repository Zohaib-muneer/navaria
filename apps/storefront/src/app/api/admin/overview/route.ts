import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeBackendOrder, requestBackend } from "@/lib/backend-api";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const upstream = await requestBackend(request, "/api/admin/overview");
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }

    const result = z
      .object({
        kpis: z.object({
          totalRevenue: z.number(),
          orderCount: z.number(),
          customerCount: z.number(),
          productCount: z.number(),
          variantCount: z.number(),
          lowMlStockCount: z.number(),
          pendingOrderCount: z.number(),
        }),
        recentOrders: z.array(z.unknown()),
      })
      .parse(payload);

    return NextResponse.json({
      metrics: {
        revenue: result.kpis.totalRevenue,
        orders: result.kpis.orderCount,
        customers: result.kpis.customerCount,
        products: result.kpis.productCount,
        variants: result.kpis.variantCount,
        lowStock: result.kpis.lowMlStockCount,
        pendingOrders: result.kpis.pendingOrderCount,
      },
      recentOrders: result.recentOrders.map(normalizeBackendOrder),
    });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to load admin overview from the backend API.", details },
      { status: 503 }
    );
  }
}

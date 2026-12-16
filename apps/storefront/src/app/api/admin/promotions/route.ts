import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { requestBackend } from "@/lib/backend-api";

const BackendPromotionSchema = z.object({
  code: z.string(),
  description: z.string(),
  discountPercent: z.number(),
  isActive: z.boolean(),
});

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const upstream = await requestBackend(request, "/api/admin/promotions");
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }
    const result = z
      .object({ promotions: z.array(BackendPromotionSchema) })
      .parse(payload);
    return NextResponse.json({
      promotions: result.promotions.map((promotion) => ({
        code: promotion.code,
        label: promotion.description,
        discountRate: promotion.discountPercent / 100,
        enabled: promotion.isActive,
      })),
    });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to load promotions from the backend API.", details },
      { status: 503 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const body = z
    .object({
      code: z.string().min(3),
      enabled: z.boolean().optional(),
      label: z.string().min(1).optional(),
      discountRate: z.number().min(0).max(0.9).optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: body.error.issues[0]?.message ?? "Invalid promotion update" },
      { status: 400 }
    );
  }

  try {
    const { discountRate, ...updates } = body.data;
    const upstream = await requestBackend(request, "/api/admin/promotions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...updates,
        ...(discountRate !== undefined
          ? { discountPercent: Math.round(discountRate * 100) }
          : {}),
      }),
    });
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }
    const result = z
      .object({ promotion: BackendPromotionSchema })
      .parse(payload);
    return NextResponse.json({
      promotion: {
        code: result.promotion.code,
        label: result.promotion.description,
        discountRate: result.promotion.discountPercent / 100,
        enabled: result.promotion.isActive,
      },
    });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to update promotion through the backend API.", details },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const body = z
    .object({
      code: z.string().trim().min(3),
      label: z.string().trim().min(3),
      discountRate: z.number().min(0.01).max(0.9),
      minSubtotal: z.number().nonnegative().optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: body.error.issues[0]?.message ?? "Invalid promotion" },
      { status: 400 }
    );
  }

  try {
    const upstream = await requestBackend(request, "/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: body.data.code,
        description: body.data.label,
        discountPercent: Math.round(body.data.discountRate * 100),
        minSubtotal: body.data.minSubtotal ?? 0,
      }),
    });
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }
    const result = z
      .object({ promotion: BackendPromotionSchema })
      .parse(payload);
    return NextResponse.json(
      {
        promotion: {
          code: result.promotion.code,
          label: result.promotion.description,
          discountRate: result.promotion.discountPercent / 100,
          enabled: result.promotion.isActive,
        },
      },
      { status: upstream.status }
    );
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to create promotion through the backend API.", details },
      { status: 503 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const body = z
    .object({ code: z.string().trim().min(3) })
    .safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: body.error.issues[0]?.message ?? "code is required" },
      { status: 400 }
    );
  }

  try {
    const upstream = await requestBackend(request, "/api/admin/promotions", {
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
      { error: "Unable to delete promotion through the backend API.", details },
      { status: 503 }
    );
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeBackendUser, requestBackend } from "@/lib/backend-api";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const upstream = await requestBackend(request, "/api/admin/customers");
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }
    const result = z.object({ customers: z.array(z.unknown()) }).parse(payload);
    return NextResponse.json({
      customers: result.customers.map(normalizeBackendUser),
    });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to load customers from the backend API.", details },
      { status: 503 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const body = z
    .object({
      userId: z.string().min(1),
      role: z.enum(["customer", "vip", "admin"]),
    })
    .safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: body.error.issues[0]?.message ?? "Invalid customer role update" },
      { status: 400 }
    );
  }

  try {
    const upstream = await requestBackend(request, "/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body.data),
    });
    const payload: unknown = await upstream.json();
    return NextResponse.json(payload, { status: upstream.status });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to update customer through the backend API.", details },
      { status: 503 }
    );
  }
}

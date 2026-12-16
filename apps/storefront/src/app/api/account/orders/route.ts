import { NextResponse } from "next/server";
import {
  normalizeBackendOrder,
  requestBackend,
} from "@/lib/backend-api";
import { getServerSession } from "@/lib/auth";
import { z } from "zod";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const upstream = await requestBackend(request, "/api/account/orders");
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }

    const result = z.object({ orders: z.array(z.unknown()) }).parse(payload);
    return NextResponse.json({
      orders: result.orders.map(normalizeBackendOrder),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown backend connection error.";
    return NextResponse.json(
      { error: "Backend order service is unavailable.", details: message },
      { status: 503 }
    );
  }
}

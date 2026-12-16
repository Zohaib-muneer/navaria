import { NextResponse } from "next/server";
import { z } from "zod";
import {
  normalizeBackendProduct,
  requestBackend,
} from "@/lib/backend-api";

export async function GET(request: Request) {
  try {
    const upstream = await requestBackend(request, "/api/products");
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }
    const result = z.object({ products: z.array(z.unknown()) }).parse(payload);
    return NextResponse.json({
      products: result.products.map(normalizeBackendProduct),
    });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to load the catalog from the backend API.", details },
      { status: 503 }
    );
  }
}

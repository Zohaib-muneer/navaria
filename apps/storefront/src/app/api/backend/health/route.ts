import { NextResponse } from "next/server";
import { requestBackend } from "@/lib/backend-api";

export async function GET(request: Request) {
  try {
    const upstream = await requestBackend(request, "/");
    const message = await upstream.text();
    if (!upstream.ok) {
      return NextResponse.json(
        { status: "unavailable", service: "api", message },
        { status: upstream.status }
      );
    }
    return NextResponse.json({ status: "ok", service: "api", message });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend connection error.";
    return NextResponse.json(
      { status: "unavailable", service: "api", details },
      { status: 503 }
    );
  }
}

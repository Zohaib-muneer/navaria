import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeBackendUser, requestBackend } from "@/lib/backend-api";
import { getServerSession } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  try {
    const upstream = await requestBackend(request, "/api/auth/session");
    const result = z
      .object({ user: z.unknown().nullable() })
      .parse(await upstream.json());
    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Unable to read the backend session." },
        { status: upstream.status }
      );
    }
    return NextResponse.json({
      user: result.user ? normalizeBackendUser(result.user) : null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown backend connection error.";
    return NextResponse.json(
      { error: "Backend session service is unavailable.", details: message },
      { status: 503 }
    );
  }
}
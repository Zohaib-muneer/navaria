import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeBackendUser, requestBackend } from "@/lib/backend-api";
import { attachSessionCookie, getServerSession, signSessionToken } from "@/lib/auth";
import { UpdateProfileSchema } from "@/lib/user-schemas";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const upstream = await requestBackend(request, "/api/account/profile");
    const result = z.object({ user: z.unknown() }).parse(await upstream.json());
    if (!upstream.ok) {
      return NextResponse.json(result, { status: upstream.status });
    }
    return NextResponse.json({ user: normalizeBackendUser(result.user) });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown backend connection error.";
    return NextResponse.json(
      { error: "Backend profile service is unavailable.", details: message },
      { status: 503 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = UpdateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
      { status: 400 }
    );
  }

  try {
    const upstream = await requestBackend(request, "/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(payload, { status: upstream.status });
    }
    const result = z.object({ user: z.unknown() }).parse(payload);
    const updated = normalizeBackendUser(result.user);
    const token = await signSessionToken({
      userId: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
    });
    const response = NextResponse.json({ user: updated });
    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown backend connection error.";
    return NextResponse.json(
      { error: "Backend profile service is unavailable.", details: message },
      { status: 503 }
    );
  }
}
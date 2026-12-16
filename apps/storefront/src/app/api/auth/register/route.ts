import { NextResponse } from "next/server";
import { z } from "zod";
import {
  attachBackendSessionCookie,
  normalizeBackendUser,
  requestBackend,
} from "@/lib/backend-api";
import { attachSessionCookie, signSessionToken } from "@/lib/auth";
import { RegisterSchema } from "@/lib/user-schemas";

const RegisterResponseSchema = z.object({
  token: z.string().min(1),
  user: z.unknown(),
});

export async function POST(request: Request) {
  const parsed = RegisterSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid account details" },
      { status: 400 }
    );
  }

  try {
    const upstream = await requestBackend(request, "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const payload: unknown = await upstream.json();
    if (!upstream.ok) {
      const error =
        typeof payload === "object" &&
        payload !== null &&
        "message" in payload &&
        typeof payload.message === "string"
          ? payload.message
          : "Could not create your account.";
      return NextResponse.json({ error }, { status: upstream.status });
    }

    const result = RegisterResponseSchema.parse(payload);
    const user = normalizeBackendUser(result.user);
    const sessionToken = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    const response = NextResponse.json({ user }, { status: 201 });
    attachSessionCookie(response, sessionToken);
    attachBackendSessionCookie(response, result.token);
    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown backend connection error.";
    return NextResponse.json(
      { error: "Unable to create your account through the API.", details: message },
      { status: 503 }
    );
  }
}

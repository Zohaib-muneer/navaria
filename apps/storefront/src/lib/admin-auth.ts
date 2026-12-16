import { NextResponse } from "next/server";
import { getServerSession, type SessionPayload } from "@/lib/auth";

export async function requireAdmin(): Promise<
  | { session: SessionPayload; response: null }
  | { session: null; response: NextResponse }
> {
  const session = await getServerSession();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (session.role !== "admin") {
    return {
      session: null,
      response: NextResponse.json({ error: "Admin access required" }, { status: 403 }),
    };
  }
  return { session, response: null };
}

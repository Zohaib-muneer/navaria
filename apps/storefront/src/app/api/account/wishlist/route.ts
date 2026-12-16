import { NextResponse } from "next/server";
import {
  forwardBackendRequest,
  proxyBackendRequest,
} from "@/lib/backend-api";
import { getServerSession } from "@/lib/auth";
import { ToggleWishlistSchema } from "@/lib/user-schemas";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return forwardBackendRequest(request, "/api/account/wishlist");
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = ToggleWishlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product slug" }, { status: 400 });
  }

  return proxyBackendRequest(request, "/api/account/wishlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });
}
import { NextResponse } from "next/server";
import {
  forwardBackendRequest,
  proxyBackendRequest,
} from "@/lib/backend-api";
import { getServerSession } from "@/lib/auth";
import { CreateAddressSchema } from "@/lib/user-schemas";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return forwardBackendRequest(request, "/api/account/addresses");
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = CreateAddressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid address" },
      { status: 400 }
    );
  }

  return proxyBackendRequest(request, "/api/account/addresses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });
}

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { addressId } = (await request.json()) as { addressId?: string };
  if (!addressId) {
    return NextResponse.json({ error: "addressId is required" }, { status: 400 });
  }
  return proxyBackendRequest(request, "/api/account/addresses", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ addressId }),
  });
}

export async function DELETE(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { addressId } = (await request.json()) as { addressId?: string };
  if (!addressId) {
    return NextResponse.json({ error: "addressId is required" }, { status: 400 });
  }
  return proxyBackendRequest(request, "/api/account/addresses", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ addressId }),
  });
}
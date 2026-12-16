import { NextResponse } from "next/server";
import {
  clearBackendSessionCookie,
} from "@/lib/backend-api";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ success: true });
  clearSessionCookie(response);
  clearBackendSessionCookie(response);
  return response;
}
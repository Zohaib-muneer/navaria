import {
  createHmac,
  pbkdf2Sync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type { UserRole } from "../generated/prisma/enums.js";

export interface JwtUserPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  exp: number;
}

export const SESSION_COOKIE_NAME = "navaria_session";
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be configured in production.");
  }
  return "navaria-api-dev-jwt-secret-change-in-production";
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("base64url");
  const derived = pbkdf2Sync(password, salt, 100_000, 32, "sha256").toString(
    "base64url"
  );
  return `${salt}.${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHash] = storedHash.split(".");
  if (!salt || !expectedHash) return false;
  const derived = pbkdf2Sync(password, salt, 100_000, 32, "sha256");
  const expectedBuf = Buffer.from(expectedHash, "base64url");
  if (derived.length !== expectedBuf.length) return false;
  return timingSafeEqual(derived, expectedBuf);
}

export function signJwt(payload: Omit<JwtUserPayload, "exp">): string {
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" })
  ).toString("base64url");
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
    })
  ).toString("base64url");

  const unsigned = `${header}.${body}`;
  const sig = createHmac("sha256", getJwtSecret())
    .update(unsigned)
    .digest("base64url");
  return `${unsigned}.${sig}`;
}

export function verifyJwt(token: string | undefined): JwtUserPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, body, sig] = parts;
  const unsigned = `${header}.${body}`;
  const expectedSig = createHmac("sha256", getJwtSecret())
    .update(unsigned)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as JwtUserPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookieHeader(
  cookieHeader: string | undefined,
  name: string
): string | undefined {
  if (!cookieHeader) return undefined;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return undefined;
}
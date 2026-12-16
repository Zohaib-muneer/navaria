import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import {
  parseCookieHeader,
  SESSION_COOKIE_NAME,
  verifyJwt,
  type JwtUserPayload,
} from "../crypto.js";

export interface AuthenticatedRequest extends Request {
  user?: JwtUserPayload;
}

export function extractTokenFromRequest(
  req: AuthenticatedRequest
): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return parseCookieHeader(req.headers.cookie, SESSION_COOKIE_NAME);
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const payload = verifyJwt(extractTokenFromRequest(req));
    if (!payload) {
      throw new UnauthorizedException("Authentication required.");
    }
    req.user = payload;
    return true;
  }
}

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const payload = verifyJwt(extractTokenFromRequest(req));
    if (payload) {
      req.user = payload;
    }
    return true;
  }
}
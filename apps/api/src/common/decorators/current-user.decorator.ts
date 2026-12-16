import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { JwtUserPayload } from "../crypto.js";

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtUserPayload | undefined => {
    const request = ctx.switchToHttp().getRequest<{ user?: JwtUserPayload }>();
    return request.user;
  }
);
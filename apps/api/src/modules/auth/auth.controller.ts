import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { Response } from "express";
import { SESSION_COOKIE_NAME, type JwtUserPayload } from "../../common/crypto.js";
import { CurrentUser } from "../../common/decorators/current-user.decorator.js";
import { OptionalAuthGuard } from "../../common/guards/auth.guard.js";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import {
  LoginSchema,
  RegisterSchema,
  type LoginDto,
  type RegisterDto,
} from "./auth.schemas.js";
import { AuthService } from "./auth.service.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  async register(
    @Body(new ZodValidationPipe(RegisterSchema)) dto: RegisterDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.register(dto);
    this.setSessionCookie(res, result.token);
    return result;
  }

  @Post("login")
  @HttpCode(200)
  async login(
    @Body(new ZodValidationPipe(LoginSchema)) dto: LoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.login(dto);
    this.setSessionCookie(res, result.token);
    return result;
  }

  @Post("logout")
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
    return { success: true };
  }

  @Get("session")
  @UseGuards(OptionalAuthGuard)
  async session(@CurrentUser() currentUser?: JwtUserPayload) {
    if (!currentUser) {
      return { user: null };
    }
    const user = await this.authService.getSessionUser(currentUser.userId);
    return { user };
  }

  private setSessionCookie(res: Response, token: string): void {
    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }
}
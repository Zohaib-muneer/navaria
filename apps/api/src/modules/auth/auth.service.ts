import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import {
  hashPassword,
  signJwt,
  verifyPassword,
} from "../../common/crypto.js";
import type { LoginDto, RegisterDto } from "./auth.schemas.js";

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException("An account with this email already exists.");
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email,
        passwordHash: hashPassword(dto.password),
      },
    });

    return {
      token: signJwt({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      }),
      user: this.sanitizeUser(user),
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    return {
      token: signJwt({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      }),
      user: this.sanitizeUser(user),
    };
  }

  async getSessionUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        addresses: true,
        wishlist: { include: { product: { select: { slug: true } } } },
      },
    });
    return user ? this.sanitizeUser(user) : null;
  }

  sanitizeUser<T extends { passwordHash: string }>(
    user: T
  ): Omit<T, "passwordHash"> {
    const safeUser = { ...user };
    Reflect.deleteProperty(safeUser, "passwordHash");
    return safeUser;
  }
}

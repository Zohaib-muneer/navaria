import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { AuthService } from "../auth/auth.service.js";
import type { CreateAddressDto, UpdateProfileDto } from "./account.schemas.js";

@Injectable()
export class AccountService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService
  ) {}

  async getProfile(userId: string) {
    const user = await this.authService.getSessionUser(userId);
    if (!user) throw new NotFoundException("User not found.");
    return { user };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: dto.name,
        phone: dto.phone ?? null,
        preferredFamilies: dto.preferredFamilies,
        concentrationPreference: dto.concentrationPreference ?? null,
        signatureNotes: dto.signatureNotes ?? null,
      },
      include: {
        addresses: true,
        wishlist: { include: { product: { select: { slug: true } } } },
      },
    });
    return { user: this.authService.sanitizeUser(updated) };
  }

  async listAddresses(userId: string) {
    const addresses = await this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { id: "asc" }],
    });
    return { addresses };
  }

  async addAddress(userId: string, dto: CreateAddressDto) {
    await this.prisma.$transaction(async (tx) => {
      const count = await tx.address.count({ where: { userId } });
      const makeDefault = dto.isDefault || count === 0;
      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }
      await tx.address.create({
        data: {
          userId,
          label: dto.label,
          recipientName: dto.recipientName,
          phone: dto.phone,
          line1: dto.line1,
          line2: dto.line2 ?? null,
          city: dto.city,
          postalCode: dto.postalCode,
          country: dto.country,
          isDefault: makeDefault,
        },
      });
    });
    return this.listAddresses(userId);
  }

  async setDefaultAddress(userId: string, addressId: string) {
    await this.prisma.$transaction(async (tx) => {
      await tx.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
      await tx.address.updateMany({
        where: { id: addressId, userId },
        data: { isDefault: true },
      });
    });
    return this.listAddresses(userId);
  }

  async deleteAddress(userId: string, addressId: string) {
    await this.prisma.$transaction(async (tx) => {
      await tx.address.deleteMany({ where: { id: addressId, userId } });
      const remaining = await tx.address.findMany({ where: { userId } });
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        await tx.address.update({
          where: { id: remaining[0].id },
          data: { isDefault: true },
        });
      }
    });
    return this.listAddresses(userId);
  }

  async getWishlist(userId: string) {
    const items = await this.prisma.wishlistItem.findMany({
      where: { userId },
      include: { product: { include: { variants: true } } },
      orderBy: { createdAt: "desc" },
    });
    return {
      wishlistSlugs: items.map((i) => i.product.slug),
      items: items.map((i) => i.product),
    };
  }

  async toggleWishlist(userId: string, slug: string) {
    const product = await this.prisma.product.findUnique({ where: { slug } });
    if (!product) throw new NotFoundException("Product not found.");

    const existing = await this.prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId, productId: product.id } },
    });

    if (existing) {
      await this.prisma.wishlistItem.delete({ where: { id: existing.id } });
    } else {
      await this.prisma.wishlistItem.create({
        data: { userId, productId: product.id },
      });
    }
    return this.getWishlist(userId);
  }

  async getOrders(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return { orders };
  }
}
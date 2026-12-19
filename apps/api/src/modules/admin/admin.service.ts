import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { Prisma } from "../../generated/prisma/client.js";
import type { z } from "zod";
import { StorefrontSettingsSchema } from "./admin.schemas.js";
import type {
  CreatePromotionSchema,
  DeletePromotionSchema,
  UpdateCustomerRoleSchema,
  UpdateOrderStatusSchema,
  UpdatePromotionSchema,
  UpsertContentSchema,
  UpsertProductSchema,
} from "./admin.schemas.js";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [
      revenueAgg,
      orderCount,
      customerCount,
      products,
      recentOrders,
      queuedJobs,
      sommelierCount,
      pendingOrderCount,
    ] = await Promise.all([
      this.prisma.order.aggregate({
        where: { status: { not: "cancelled" } },
        _sum: { total: true },
      }),
      this.prisma.order.count(),
      this.prisma.user.count(),
      this.prisma.product.findMany({
        select: {
          id: true,
          slug: true,
          title: true,
          stockMl: true,
          lowStockThresholdMl: true,
          _count: { select: { variants: true } },
        },
      }),
      this.prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      this.prisma.workerJob.count({ where: { status: "queued" } }),
      this.prisma.sommelierLog.count(),
      this.prisma.order.count({
        where: { status: { in: ["pending", "processing"] } },
      }),
    ]);

    const lowMlStock = products.filter(
      (p) => p.stockMl <= p.lowStockThresholdMl
    );

    return {
      kpis: {
        totalRevenue: revenueAgg._sum.total ?? 0,
        orderCount,
        customerCount,
        productCount: products.length,
        variantCount: products.reduce(
          (sum, product) => sum + product._count.variants,
          0
        ),
        lowMlStockCount: lowMlStock.length,
        pendingOrderCount,
        queuedWorkerJobs: queuedJobs,
        sommelierQueries: sommelierCount,
      },
      lowMlStock,
      recentOrders,
    };
  }

  async listOrders() {
    const orders = await this.prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return { orders };
  }

  async updateOrderStatus(dto: z.infer<typeof UpdateOrderStatusSchema>) {
    const order = await this.prisma.order.update({
      where: { id: dto.orderId },
      data: { status: dto.status },
      include: { items: true },
    });
    return { order };
  }

  async deleteOrder(orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return false;
    await this.prisma.order.delete({ where: { id: orderId } });
    return true;
  }

  async listProducts() {
    const products = await this.prisma.product.findMany({
      include: { variants: true },
      orderBy: { createdAt: "asc" },
    });
    return { products };
  }

  async createOrUpdateProduct(dto: z.infer<typeof UpsertProductSchema>) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({
        where: { slug: dto.slug },
      });

      const storefrontData = {
        category: dto.category,
        pricingTier: dto.pricingTier,
        dealTag: dto.dealTag ?? null,
        oilBase: dto.oilBase ?? null,
        alcoholFree: dto.alcoholFree,
        craftStory: dto.craftStory,
        layeringTip: dto.layeringTip,
        pairedSlug: dto.pairedSlug ?? null,
        rating: dto.rating,
        reviewCount: dto.reviewCount,
        longevityScore: dto.longevityScore,
        sillageScore: dto.sillageScore,
        seasonality: dto.seasonality,
        occasions: dto.occasions,
        imageAlt: dto.imageAlt,
        imageCredit: dto.imageCredit ?? null,
        featured: dto.featured,
        bestseller: dto.bestseller,
        variants: dto.variants.map((variant) => ({
          label: variant.label,
          volume: variant.volume,
          inStock: variant.inStock,
        })),
      } satisfies Prisma.InputJsonObject;

      const variants = dto.variants.map((variant, index) => {
        const parsedVolume = Number.parseInt(variant.volume, 10);
        return {
          sku: `NV-${dto.slug.toUpperCase().replace(/[^A-Z0-9]+/g, "-")}-${index + 1}`,
          sizeLabel: variant.label,
          volumeMl: Number.isFinite(parsedVolume) && parsedVolume > 0 ? parsedVolume : 50,
          price: variant.price,
          compareAtPrice: variant.compareAtPrice ?? null,
          isDefault: index === 0,
        };
      });

      const baseProductData = {
        slug: dto.slug,
        title: dto.title,
        subtitle: dto.subtitle,
        description: dto.description,
        concentration: dto.concentration,
        scentFamily: dto.scentFamily,
        topNotes: dto.topNotes,
        heartNotes: dto.heartNotes,
        baseNotes: dto.baseNotes,
        longevityHours: dto.longevityHours,
        sillage: dto.sillage,
        imageUrl: dto.imageUrl,
        stockMl: dto.stockMl,
        lowStockThresholdMl: dto.lowStockThresholdMl,
        isActive: dto.stockMl > 0,
        storefrontData,
      };

      const product = existing
        ? await tx.product.update({
            where: { id: existing.id },
            data: {
              ...baseProductData,
              variants: {
                deleteMany: {},
                create: variants,
              },
            },
            include: { variants: true },
          })
        : await tx.product.create({
            data: {
              ...baseProductData,
              variants: {
                create: variants,
              },
              ledger: {
                create: {
                  deltaMl: dto.stockMl,
                  balanceAfterMl: dto.stockMl,
                  reason: "INITIAL_BATCH",
                  note: "Created via admin portal",
                },
              },
            },
            include: { variants: true },
          });

      if (existing && dto.stockMl !== existing.stockMl) {
        await tx.mlInventoryLedger.create({
          data: {
            productId: product.id,
            deltaMl: dto.stockMl - existing.stockMl,
            balanceAfterMl: dto.stockMl,
            reason: "MANUAL_ADJUSTMENT",
            note: "Inventory updated via admin portal",
          },
        });
      }

      await tx.workerJob.create({
        data: {
          type: "REINDEX_PRODUCT_EMBEDDING",
          payload: { productId: product.id },
        },
      });

      return { product };
    });
  }

  async deleteProduct(slug: string) {
    const product = await this.prisma.product.findUnique({ where: { slug } });
    if (!product) return false;
    await this.prisma.product.update({
      where: { id: product.id },
      data: { isActive: false },
    });
    return true;
  }

  async listCustomers() {
    const customers = await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        preferredFamilies: true,
        concentrationPreference: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return { customers };
  }

  async updateCustomerRole(dto: z.infer<typeof UpdateCustomerRoleSchema>) {
    const user = await this.prisma.user.update({
      where: { id: dto.userId },
      data: { role: dto.role },
      select: { id: true, name: true, email: true, role: true },
    });
    return { user };
  }

  async listPromotions() {
    const promotions = await this.prisma.promotion.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { promotions };
  }

  async createPromotion(dto: z.infer<typeof CreatePromotionSchema>) {
    const promotion = await this.prisma.promotion.create({
      data: {
        code: dto.code,
        description: dto.description,
        discountPercent: dto.discountPercent,
        minSubtotal: dto.minSubtotal,
      },
    });
    return { promotion };
  }

  async updatePromotion(dto: z.infer<typeof UpdatePromotionSchema>) {
    const promotion = await this.prisma.promotion.update({
      where: { code: dto.code },
      data: {
        ...(dto.enabled !== undefined ? { isActive: dto.enabled } : {}),
        ...(dto.label ? { description: dto.label } : {}),
        ...(dto.discountPercent !== undefined
          ? { discountPercent: dto.discountPercent }
          : {}),
      },
    });
    return { promotion };
  }

  async deletePromotion(dto: z.infer<typeof DeletePromotionSchema>) {
    const result = await this.prisma.promotion.deleteMany({
      where: { code: dto.code },
    });
    return result.count > 0;
  }

  async listContent() {
    const blocks = await this.prisma.contentBlock.findMany({
      orderBy: { key: "asc" },
    });
    return { blocks };
  }

  async getStorefrontSettings() {
    const block = await this.prisma.contentBlock.findUnique({
      where: { key: "storefront-settings" },
      select: { metadata: true },
    });
    const parsed = StorefrontSettingsSchema.safeParse(block?.metadata);
    return { settings: parsed.success ? parsed.data : null };
  }

  async getPublicStorefrontConfig() {
    const [block, promotions] = await Promise.all([
      this.prisma.contentBlock.findUnique({
        where: { key: "storefront-settings" },
        select: { metadata: true },
      }),
      this.prisma.promotion.findMany({
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
        },
        orderBy: { createdAt: "desc" },
        select: { code: true, description: true, discountPercent: true },
      }),
    ]);
    const parsed = StorefrontSettingsSchema.safeParse(block?.metadata);
    return {
      settings: parsed.success
        ? {
            brandName: parsed.data.brandName,
            tagline: parsed.data.tagline,
            supportEmail: parsed.data.supportEmail,
            supportPhone: parsed.data.supportPhone,
            supportHours: parsed.data.supportHours,
            locations: parsed.data.locations,
            freeShippingThreshold: parsed.data.freeShippingThreshold,
            freeSampleThreshold: parsed.data.freeSampleThreshold,
            paymentMethods: parsed.data.paymentMethods,
          }
        : null,
      promotions: promotions.map((promotion) => ({
        code: promotion.code,
        label: promotion.description,
        discountRate: promotion.discountPercent / 100,
      })),
    };
  }

  async updateStorefrontSettings(
    settings: z.infer<typeof StorefrontSettingsSchema>
  ) {
    const metadata = settings satisfies Prisma.InputJsonObject;
    await this.prisma.contentBlock.upsert({
      where: { key: "storefront-settings" },
      update: {
        title: "Storefront settings",
        body: "Persisted storefront and checkout configuration.",
        metadata,
      },
      create: {
        key: "storefront-settings",
        title: "Storefront settings",
        body: "Persisted storefront and checkout configuration.",
        metadata,
      },
    });
    return { settings };
  }

  async upsertContent(dto: z.infer<typeof UpsertContentSchema>) {
    const block = await this.prisma.contentBlock.upsert({
      where: { key: dto.key },
      update: { title: dto.title, body: dto.body },
      create: { key: dto.key, title: dto.title, body: dto.body },
    });
    return { block };
  }
}
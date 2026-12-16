import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { CheckoutDto } from "./orders.schemas.js";
import { z } from "zod";
import { StorefrontSettingsSchema } from "../admin/admin.schemas.js";

const StorefrontVariantStockSchema = z.object({
  variants: z.array(
    z.object({
      label: z.string(),
      inStock: z.boolean(),
    })
  ),
});

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async checkout(dto: CheckoutDto, userId?: string) {
    return this.prisma.$transaction(async (tx) => {
      const settingsBlock = await tx.contentBlock.findUnique({
        where: { key: "storefront-settings" },
        select: { metadata: true },
      });
      const settingsResult = StorefrontSettingsSchema.safeParse(
        settingsBlock?.metadata
      );
      const settings = settingsResult.success ? settingsResult.data : null;
      const paymentConfig = settings?.paymentMethods.find(
        (method) => method.id === dto.paymentMethod
      );
      if (paymentConfig && !paymentConfig.enabled) {
        throw new BadRequestException("This payment method is currently unavailable.");
      }

      let subtotal = 0;
      const preparedItems: Array<{
        productId: string;
        slug: string;
        title: string;
        imageUrl: string;
        sizeLabel: string;
        volumeMl: number;
        quantity: number;
        unitPrice: number;
        lowStockThresholdMl: number;
      }> = [];

      const mlDemandByProduct = new Map<string, number>();

      for (const reqItem of dto.items) {
        const product = await tx.product.findUnique({
          where: { slug: reqItem.slug },
          include: { variants: true },
        });
        if (!product || !product.isActive) {
          throw new NotFoundException(`Product '${reqItem.slug}' not available.`);
        }

        const variant = reqItem.sizeLabel
          ? product.variants.find((v) => v.sizeLabel === reqItem.sizeLabel)
          : product.variants.find((v) => v.isDefault) ?? product.variants[0];

        if (!variant) {
          throw new BadRequestException(
            `No size variant found for '${reqItem.slug}'.`
          );
        }
        const storefrontData = StorefrontVariantStockSchema.safeParse(
          product.storefrontData
        );
        const storefrontVariant = storefrontData.success
          ? storefrontData.data.variants.find(
              (item) => item.label === variant.sizeLabel
            )
          : undefined;
        if (storefrontVariant && !storefrontVariant.inStock) {
          throw new ConflictException(
            `Selected size '${variant.sizeLabel}' is out of stock.`
          );
        }

        const mlNeeded = variant.volumeMl * reqItem.quantity;
        mlDemandByProduct.set(
          product.id,
          (mlDemandByProduct.get(product.id) ?? 0) + mlNeeded
        );

        subtotal += variant.price * reqItem.quantity;
        preparedItems.push({
          productId: product.id,
          slug: product.slug,
          title: product.title,
          imageUrl: product.imageUrl,
          sizeLabel: variant.sizeLabel,
          volumeMl: variant.volumeMl,
          quantity: reqItem.quantity,
          unitPrice: variant.price,
          lowStockThresholdMl: product.lowStockThresholdMl,
        });
      }

      const orderNumber = `NV-${new Date().getFullYear()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

      let discount = 0;
      let appliedPromo: string | null = null;
      if (dto.promoCode) {
        const promo = await tx.promotion.findUnique({
          where: { code: dto.promoCode.toUpperCase() },
        });
        if (
          promo &&
          promo.isActive &&
          (!promo.expiresAt || promo.expiresAt > new Date()) &&
          subtotal >= promo.minSubtotal
        ) {
          discount = Number(
            ((subtotal * promo.discountPercent) / 100).toFixed(2)
          );
          appliedPromo = promo.code;
        }
      }

      const discountedSubtotal = Math.max(0, subtotal - discount);
      const shippingThreshold = settings?.freeShippingThreshold ?? 95;
      const shipping = discountedSubtotal >= shippingThreshold ? 0 : 10;
      const paymentFee =
        paymentConfig?.feeAmount ??
        (dto.paymentMethod === "cod" ? 5 : 0);
      const total = Math.max(
        0,
        Number((discountedSubtotal + shipping + paymentFee).toFixed(2))
      );
      if (dto.paymentMethod === "cod" && total > 500) {
        throw new BadRequestException(
          "Cash on Delivery is limited to orders up to Rs 500."
        );
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: userId ?? null,
          customerEmail: dto.customerEmail.toLowerCase(),
          customerName: dto.customerName,
          status: "pending",
          subtotal,
          shipping,
          discount,
          paymentFee,
          total,
          promoCode: appliedPromo,
          paymentMethod: dto.paymentMethod,
          shippingCity: dto.shippingCity,
          shippingLine1: dto.shippingLine1,
          shippingPhone: dto.shippingPhone,
          shippingPostalCode: dto.shippingPostalCode,
          shippingCountry: dto.shippingCountry,
          paymentReference: dto.paymentReference ?? null,
          paymentInstructions: dto.paymentInstructions ?? null,
          items: {
            create: preparedItems.map((i) => ({
              productId: i.productId,
              slug: i.slug,
              title: i.title,
              imageUrl: i.imageUrl,
              sizeLabel: i.sizeLabel,
              volumeMl: i.volumeMl,
              quantity: i.quantity,
              unitPrice: i.unitPrice,
            })),
          },
        },
        include: { items: true },
      });

      // Atomic ML stock deduction with race-condition guard
      for (const [productId, neededMl] of mlDemandByProduct.entries()) {
        const updatedCount = await tx.product.updateMany({
          where: {
            id: productId,
            stockMl: { gte: neededMl },
          },
          data: {
            stockMl: { decrement: neededMl },
          },
        });

        if (updatedCount.count === 0) {
          throw new ConflictException(
            `Insufficient ML stock to fulfill order for product ${productId}.`
          );
        }

        const fresh = await tx.product.findUniqueOrThrow({
          where: { id: productId },
          select: { id: true, slug: true, stockMl: true, lowStockThresholdMl: true },
        });

        await tx.mlInventoryLedger.create({
          data: {
            productId: fresh.id,
            deltaMl: -neededMl,
            balanceAfterMl: fresh.stockMl,
            reason: "SALE_DEDUCTION",
            referenceId: order.id,
            note: `Order ${order.orderNumber}`,
          },
        });

        if (fresh.stockMl <= fresh.lowStockThresholdMl) {
          await tx.workerJob.create({
            data: {
              type: "LOW_ML_STOCK_ALERT",
              payload: {
                productId: fresh.id,
                slug: fresh.slug,
                stockMl: fresh.stockMl,
              },
            },
          });
        }
      }

      await tx.workerJob.create({
        data: {
          type: "ORDER_CONFIRMATION_EMAIL",
          payload: {
            orderId: order.id,
            orderNumber: order.orderNumber,
            email: order.customerEmail,
            total: order.total,
          },
        },
      });

      return { order };
    });
  }
}
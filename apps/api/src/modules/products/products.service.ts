import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { AdjustMlStockDto } from "./products.schemas.js";

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async listCatalog(scentFamily?: string) {
    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        stockMl: { gt: 0 },
        ...(scentFamily ? { scentFamily } : {}),
      },
      include: {
        variants: { orderBy: { volumeMl: "asc" } },
      },
      orderBy: { createdAt: "asc" },
    });
    return { products };
  }

  async getBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        variants: { orderBy: { volumeMl: "asc" } },
        ledger: { orderBy: { createdAt: "desc" }, take: 15 },
      },
    });
    if (!product || !product.isActive || product.stockMl <= 0) {
      throw new NotFoundException(`Fragrance '${slug}' not found.`);
    }
    return { product };
  }

  async adjustMlStock(slug: string, dto: AdjustMlStockDto) {
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { slug } });
      if (!product) {
        throw new NotFoundException(`Fragrance '${slug}' not found.`);
      }

      const nextBalance = product.stockMl + dto.deltaMl;
      if (nextBalance < 0) {
        throw new BadRequestException(
          `Insufficient ML stock. Available: ${product.stockMl}ml`
        );
      }

      const updated = await tx.product.update({
        where: { id: product.id },
        data: { stockMl: nextBalance },
      });

      const entry = await tx.mlInventoryLedger.create({
        data: {
          productId: product.id,
          deltaMl: dto.deltaMl,
          balanceAfterMl: nextBalance,
          reason: dto.reason,
          note: dto.note ?? null,
        },
      });

      if (nextBalance <= updated.lowStockThresholdMl) {
        await tx.workerJob.create({
          data: {
            type: "LOW_ML_STOCK_ALERT",
            payload: {
              productId: updated.id,
              slug: updated.slug,
              stockMl: nextBalance,
            },
          },
        });
      }

      return { product: updated, ledgerEntry: entry };
    });
  }
}
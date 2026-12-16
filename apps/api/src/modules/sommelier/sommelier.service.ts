import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { EmbeddingService, toPgVectorLiteral } from "./embedding.service.js";
import type { SommelierQueryDto } from "./sommelier.schemas.js";

export interface VectorMatchRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  concentration: string;
  scentFamily: string;
  imageUrl: string;
  stockMl: number;
  similarity: number;
}

@Injectable()
export class SommelierService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly embeddingService: EmbeddingService
  ) {}

  async recommend(dto: SommelierQueryDto, userId?: string) {
    let profileContext = "";
    if (userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          preferredFamilies: true,
          concentrationPreference: true,
          signatureNotes: true,
        },
      });
      if (user) {
        profileContext = [
          ...user.preferredFamilies,
          user.concentrationPreference ?? "",
          user.signatureNotes ?? "",
        ].join(" ");
      }
    }

    const combinedQuery = `${dto.prompt} ${profileContext}`.trim();
    const vector = await this.embeddingService.generateEmbedding(combinedQuery);
    const vectorLiteral = toPgVectorLiteral(vector);

    const matches = await this.prisma.$queryRaw<VectorMatchRow[]>`
      SELECT
        "id",
        "slug",
        "title",
        "subtitle",
        "concentration",
        "scentFamily",
        "imageUrl",
        "stockMl",
        1 - ("embedding" <=> ${vectorLiteral}::vector) AS "similarity"
      FROM "Product"
      WHERE "isActive" = true AND "embedding" IS NOT NULL
      ORDER BY "embedding" <=> ${vectorLiteral}::vector
      LIMIT ${dto.limit}
    `;

    await this.prisma.sommelierLog.create({
      data: {
        userId: userId ?? null,
        queryText: dto.prompt,
        matchedSlugs: matches.map((m) => m.slug),
      },
    });

    return {
      query: dto.prompt,
      recommendations: matches,
    };
  }

  async reindexProduct(productId: string): Promise<void> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) return;

    const text = [
      product.title,
      product.subtitle,
      product.description,
      product.scentFamily,
      product.concentration,
      ...product.topNotes,
      ...product.heartNotes,
      ...product.baseNotes,
    ].join(" ");

    const vector = await this.embeddingService.generateEmbedding(text);
    const literal = toPgVectorLiteral(vector);

    await this.prisma.$executeRaw`
      UPDATE "Product"
      SET "embedding" = ${literal}::vector
      WHERE "id" = ${product.id}
    `;
  }
}
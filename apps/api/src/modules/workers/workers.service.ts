import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { SommelierService } from "../sommelier/sommelier.service.js";

interface ClaimedJob {
  id: string;
  type: string;
  payload: Record<string, unknown>;
}

@Injectable()
export class WorkersService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WorkersService.name);
  private timer: NodeJS.Timeout | null = null;
  private isPolling = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly sommelierService: SommelierService
  ) {}

  onModuleInit(): void {
    this.timer = setInterval(() => {
      void this.processNextBatch().catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Unknown error";
        this.logger.error(`Worker polling failed: ${message}`);
      });
    }, 5_000);
  }

  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async processNextBatch(): Promise<number> {
    if (this.isPolling) return 0;
    this.isPolling = true;
    let processed = 0;

    try {
      const jobs = await this.prisma.$queryRaw<ClaimedJob[]>`
        WITH next_jobs AS (
          SELECT "id"
          FROM "WorkerJob"
          WHERE "status" = 'queued' AND "runAt" <= NOW()
          ORDER BY "createdAt" ASC
          FOR UPDATE SKIP LOCKED
          LIMIT 5
        )
        UPDATE "WorkerJob" j
        SET "status" = 'processing', "attempts" = j."attempts" + 1
        FROM next_jobs
        WHERE j."id" = next_jobs."id"
        RETURNING j."id", j."type", j."payload";
      `;

      for (const job of jobs) {
        try {
          await this.executeJob(job);
          await this.prisma.workerJob.update({
            where: { id: job.id },
            data: { status: "completed", completedAt: new Date() },
          });
          processed += 1;
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown error";
          await this.prisma.workerJob.update({
            where: { id: job.id },
            data: { status: "failed", lastError: message },
          });
          this.logger.error(`Worker job ${job.id} (${job.type}) failed: ${message}`);
        }
      }
    } finally {
      this.isPolling = false;
    }

    return processed;
  }

  private async executeJob(job: ClaimedJob): Promise<void> {
    if (job.type === "REINDEX_PRODUCT_EMBEDDING") {
      const productId = job.payload.productId;
      if (typeof productId !== "string" || productId.length === 0) {
        throw new Error("REINDEX_PRODUCT_EMBEDDING job requires productId.");
      }
      await this.sommelierService.reindexProduct(productId);
      return;
    }

    if (job.type === "LOW_ML_STOCK_ALERT") {
      this.logger.warn(
        `Low ML Stock Alert: ${String(job.payload.slug)} has ${String(
          job.payload.stockMl
        )}ml remaining.`
      );
      return;
    }

    if (job.type === "ORDER_CONFIRMATION_EMAIL") {
      this.logger.log(
        `Dispatched confirmation for order ${String(
          job.payload.orderNumber
        )} to ${String(job.payload.email)}`
      );
      return;
    }

    throw new Error(`Unsupported worker job type: ${job.type}`);
  }

  async listRecentJobs() {
    const jobs = await this.prisma.workerJob.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
    });
    return { jobs };
  }
}
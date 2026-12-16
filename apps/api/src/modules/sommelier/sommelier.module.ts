import { Module } from "@nestjs/common";
import { EmbeddingService } from "./embedding.service.js";
import { SommelierController } from "./sommelier.controller.js";
import { SommelierService } from "./sommelier.service.js";

@Module({
  controllers: [SommelierController],
  providers: [EmbeddingService, SommelierService],
  exports: [EmbeddingService, SommelierService],
})
export class SommelierModule {}
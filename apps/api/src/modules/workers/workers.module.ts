import { Module } from "@nestjs/common";
import { SommelierModule } from "../sommelier/sommelier.module.js";
import { WorkersController } from "./workers.controller.js";
import { WorkersService } from "./workers.service.js";

@Module({
  imports: [SommelierModule],
  controllers: [WorkersController],
  providers: [WorkersService],
})
export class WorkersModule {}
import { Controller, Get, Post, UseGuards } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator.js";
import { JwtAuthGuard } from "../../common/guards/auth.guard.js";
import { RolesGuard } from "../../common/guards/roles.guard.js";
import { WorkersService } from "./workers.service.js";

@Controller("admin/workers")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class WorkersController {
  constructor(private readonly workersService: WorkersService) {}

  @Get()
  listJobs() {
    return this.workersService.listRecentJobs();
  }

  @Post("run")
  async triggerRun() {
    const processed = await this.workersService.processNextBatch();
    return { processed };
  }
}
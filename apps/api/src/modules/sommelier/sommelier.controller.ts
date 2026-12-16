import { Body, Controller, HttpCode, Post, UseGuards } from "@nestjs/common";
import type { JwtUserPayload } from "../../common/crypto.js";
import { CurrentUser } from "../../common/decorators/current-user.decorator.js";
import { OptionalAuthGuard } from "../../common/guards/auth.guard.js";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import {
  SommelierQuerySchema,
  type SommelierQueryDto,
} from "./sommelier.schemas.js";
import { SommelierService } from "./sommelier.service.js";

@Controller("sommelier")
export class SommelierController {
  constructor(private readonly sommelierService: SommelierService) {}

  @Post()
  @HttpCode(200)
  @UseGuards(OptionalAuthGuard)
  recommend(
    @Body(new ZodValidationPipe(SommelierQuerySchema)) dto: SommelierQueryDto,
    @CurrentUser() user?: JwtUserPayload
  ) {
    return this.sommelierService.recommend(dto, user?.userId);
  }
}
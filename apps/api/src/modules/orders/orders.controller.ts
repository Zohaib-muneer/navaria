import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import type { JwtUserPayload } from "../../common/crypto.js";
import { CurrentUser } from "../../common/decorators/current-user.decorator.js";
import { OptionalAuthGuard } from "../../common/guards/auth.guard.js";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { CheckoutSchema, type CheckoutDto } from "./orders.schemas.js";
import { OrdersService } from "./orders.service.js";

@Controller("checkout")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(OptionalAuthGuard)
  checkout(
    @Body(new ZodValidationPipe(CheckoutSchema)) dto: CheckoutDto,
    @CurrentUser() user?: JwtUserPayload
  ) {
    return this.ordersService.checkout(dto, user?.userId);
  }
}
import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator.js";
import { JwtAuthGuard } from "../../common/guards/auth.guard.js";
import { RolesGuard } from "../../common/guards/roles.guard.js";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import {
  AdjustMlStockSchema,
  type AdjustMlStockDto,
} from "./products.schemas.js";
import { ProductsService } from "./products.service.js";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  list(@Query("scentFamily") scentFamily?: string) {
    return this.productsService.listCatalog(scentFamily);
  }

  @Get(":slug")
  getOne(@Param("slug") slug: string) {
    return this.productsService.getBySlug(slug);
  }

  @Post(":slug/ml-adjustment")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  adjustMlStock(
    @Param("slug") slug: string,
    @Body(new ZodValidationPipe(AdjustMlStockSchema)) dto: AdjustMlStockDto
  ) {
    return this.productsService.adjustMlStock(slug, dto);
  }
}
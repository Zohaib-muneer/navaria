import {
  Body,
  Controller,
  Delete,
  Get,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import type { z } from "zod";
import { Roles } from "../../common/decorators/roles.decorator.js";
import { JwtAuthGuard } from "../../common/guards/auth.guard.js";
import { RolesGuard } from "../../common/guards/roles.guard.js";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import {
  CreatePromotionSchema,
  DeletePromotionSchema,
  DeleteOrderSchema,
  DeleteProductSchema,
  UpdateCustomerRoleSchema,
  UpdateOrderStatusSchema,
  UpdatePromotionSchema,
  UpdateStorefrontSettingsSchema,
  UpsertContentSchema,
  UpsertProductSchema,
} from "./admin.schemas.js";
import { AdminService } from "./admin.service.js";

@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class AdminController {
  private readonly logger = new Logger(AdminController.name);

  constructor(private readonly adminService: AdminService) {}

  @Get("overview")
  overview() {
    return this.adminService.getOverview();
  }

  @Get("orders")
  listOrders() {
    return this.adminService.listOrders();
  }

  @Patch("orders")
  updateOrder(
    @Body(new ZodValidationPipe(UpdateOrderStatusSchema))
    dto: z.infer<typeof UpdateOrderStatusSchema>
  ) {
    return this.adminService.updateOrderStatus(dto);
  }

  @Delete("orders")
  async deleteOrder(
    @Body(new ZodValidationPipe(DeleteOrderSchema))
    dto: z.infer<typeof DeleteOrderSchema>
  ) {
    const deleted = await this.adminService.deleteOrder(dto.orderId);
    if (!deleted) throw new NotFoundException("Order not found.");
    return { deleted: true };
  }

  @Get("products")
  listProducts() {
    return this.adminService.listProducts();
  }

  @Post("products")
  upsertProduct(
    @Body(new ZodValidationPipe(UpsertProductSchema))
    dto: z.infer<typeof UpsertProductSchema>
  ) {
    return this.adminService.createOrUpdateProduct(dto).catch((error: unknown) => {
      const details =
        error instanceof Error ? error.message : "Unknown product save error.";
      this.logger.error(
        `Product save failed: ${details}`,
        error instanceof Error ? error.stack : undefined
      );
      throw new InternalServerErrorException(
        process.env.NODE_ENV === "production"
          ? "Unable to save product."
          : details
      );
    });
  }

  @Patch("products")
  updateProduct(
    @Body(new ZodValidationPipe(UpsertProductSchema))
    dto: z.infer<typeof UpsertProductSchema>
  ) {
    return this.adminService.createOrUpdateProduct(dto);
  }

  @Delete("products")
  async deleteProduct(
    @Body(new ZodValidationPipe(DeleteProductSchema))
    dto: z.infer<typeof DeleteProductSchema>
  ) {
    const deleted = await this.adminService.deleteProduct(dto.slug);
    if (!deleted) throw new NotFoundException("Product not found.");
    return { deleted: true };
  }

  @Get("customers")
  listCustomers() {
    return this.adminService.listCustomers();
  }

  @Patch("customers")
  updateCustomer(
    @Body(new ZodValidationPipe(UpdateCustomerRoleSchema))
    dto: z.infer<typeof UpdateCustomerRoleSchema>
  ) {
    return this.adminService.updateCustomerRole(dto);
  }

  @Get("promotions")
  listPromotions() {
    return this.adminService.listPromotions();
  }

  @Post("promotions")
  createPromotion(
    @Body(new ZodValidationPipe(CreatePromotionSchema))
    dto: z.infer<typeof CreatePromotionSchema>
  ) {
    return this.adminService.createPromotion(dto);
  }

  @Patch("promotions")
  updatePromotion(
    @Body(new ZodValidationPipe(UpdatePromotionSchema))
    dto: z.infer<typeof UpdatePromotionSchema>
  ) {
    return this.adminService.updatePromotion(dto);
  }

  @Delete("promotions")
  async deletePromotion(
    @Body(new ZodValidationPipe(DeletePromotionSchema))
    dto: z.infer<typeof DeletePromotionSchema>
  ) {
    const deleted = await this.adminService.deletePromotion(dto);
    if (!deleted) throw new NotFoundException("Promotion not found.");
    return { deleted: true };
  }

  @Get("storefront-settings")
  storefrontSettings() {
    return this.adminService.getStorefrontSettings();
  }

  @Patch("storefront-settings")
  updateStorefrontSettings(
    @Body(new ZodValidationPipe(UpdateStorefrontSettingsSchema))
    dto: z.infer<typeof UpdateStorefrontSettingsSchema>
  ) {
    return this.adminService.updateStorefrontSettings(dto.settings);
  }

  @Get("content")
  listContent() {
    return this.adminService.listContent();
  }

  @Patch("content")
  upsertContent(
    @Body(new ZodValidationPipe(UpsertContentSchema))
    dto: z.infer<typeof UpsertContentSchema>
  ) {
    return this.adminService.upsertContent(dto);
  }
}

@Controller("storefront")
export class PublicStorefrontController {
  constructor(private readonly adminService: AdminService) {}

  @Get("config")
  config() {
    return this.adminService.getPublicStorefrontConfig();
  }
}
import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import type { JwtUserPayload } from "../../common/crypto.js";
import { CurrentUser } from "../../common/decorators/current-user.decorator.js";
import { JwtAuthGuard } from "../../common/guards/auth.guard.js";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import {
  AddressIdSchema,
  CreateAddressSchema,
  ToggleWishlistSchema,
  UpdateProfileSchema,
  type CreateAddressDto,
  type UpdateProfileDto,
} from "./account.schemas.js";
import { AccountService } from "./account.service.js";

@Controller("account")
@UseGuards(JwtAuthGuard)
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get("profile")
  getProfile(@CurrentUser() user: JwtUserPayload) {
    return this.accountService.getProfile(user.userId);
  }

  @Patch("profile")
  updateProfile(
    @CurrentUser() user: JwtUserPayload,
    @Body(new ZodValidationPipe(UpdateProfileSchema)) dto: UpdateProfileDto
  ) {
    return this.accountService.updateProfile(user.userId, dto);
  }

  @Get("addresses")
  listAddresses(@CurrentUser() user: JwtUserPayload) {
    return this.accountService.listAddresses(user.userId);
  }

  @Post("addresses")
  addAddress(
    @CurrentUser() user: JwtUserPayload,
    @Body(new ZodValidationPipe(CreateAddressSchema)) dto: CreateAddressDto
  ) {
    return this.accountService.addAddress(user.userId, dto);
  }

  @Patch("addresses")
  setDefaultAddress(
    @CurrentUser() user: JwtUserPayload,
    @Body(new ZodValidationPipe(AddressIdSchema)) body: { addressId: string }
  ) {
    return this.accountService.setDefaultAddress(user.userId, body.addressId);
  }

  @Delete("addresses")
  deleteAddress(
    @CurrentUser() user: JwtUserPayload,
    @Body(new ZodValidationPipe(AddressIdSchema)) body: { addressId: string }
  ) {
    return this.accountService.deleteAddress(user.userId, body.addressId);
  }

  @Get("wishlist")
  getWishlist(@CurrentUser() user: JwtUserPayload) {
    return this.accountService.getWishlist(user.userId);
  }

  @Post("wishlist")
  toggleWishlist(
    @CurrentUser() user: JwtUserPayload,
    @Body(new ZodValidationPipe(ToggleWishlistSchema)) body: { slug: string }
  ) {
    return this.accountService.toggleWishlist(user.userId, body.slug);
  }

  @Get("orders")
  getOrders(@CurrentUser() user: JwtUserPayload) {
    return this.accountService.getOrders(user.userId);
  }
}
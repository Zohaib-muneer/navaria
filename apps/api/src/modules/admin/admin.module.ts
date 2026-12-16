import { Module } from "@nestjs/common";
import {
  AdminController,
  PublicStorefrontController,
} from "./admin.controller.js";
import { AdminService } from "./admin.service.js";

@Module({
  controllers: [AdminController, PublicStorefrontController],
  providers: [AdminService],
})
export class AdminModule {}
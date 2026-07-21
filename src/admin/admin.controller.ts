import { Controller, Get, Patch, Param, Body, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { AdminService } from "./admin.service";
import { VerifyPropertyDto } from "./dto/verify-property.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";

@ApiTags("Admin")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin")
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get("properties")
  listByStatus(@Query("status") status?: string) {
    return this.adminService.listPropertiesByStatus(status);
  }

  @Patch("properties/:id/verify")
  verify(@Param("id") id: string, @Body() body: VerifyPropertyDto) {
    return this.adminService.verifyProperty(id, body.approve ?? true);
  }

  @Get("users")
  listUsers() {
    return this.adminService.listUsers();
  }

  @Get("stats")
  stats() {
    return this.adminService.stats();
  }
}

import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, Req, UseGuards, HttpCode,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { PropertiesService } from "./properties.service";
import { CreatePropertyDto, UpdatePropertyDto, ListPropertiesDto } from "./dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";

const LISTER_ROLES = ["SELLER", "AGENT", "BUILDER"];

@ApiTags("Properties")
@Controller("properties")
export class PropertiesController {
  constructor(private propertiesService: PropertiesService) {}

  @Get()
  list(@Query() query: ListPropertiesDto) {
    return this.propertiesService.list(query);
  }

  // NOTE: must be declared before ":id" so "mine" isn't swallowed as an id param.
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...LISTER_ROLES)
  @Get("mine")
  mine(@Req() req: any) {
    return this.propertiesService.listMine(req.user.id);
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.propertiesService.getById(id);
  }

  // Only SELLER/AGENT/BUILDER accounts can list a property — BUYER/RENTER are blocked.
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...LISTER_ROLES)
  @Post()
  create(@Body() data: CreatePropertyDto, @Req() req: any) {
    return this.propertiesService.create(data, req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...LISTER_ROLES)
  @Patch(":id")
  async update(@Param("id") id: string, @Body() data: UpdatePropertyDto, @Req() req: any) {
    await this.propertiesService.assertOwnerOrAdmin(id, req.user);
    return this.propertiesService.update(id, data);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...LISTER_ROLES)
  @Delete(":id")
  @HttpCode(204)
  async remove(@Param("id") id: string, @Req() req: any) {
    await this.propertiesService.assertOwnerOrAdmin(id, req.user);
    return this.propertiesService.remove(id);
  }
}

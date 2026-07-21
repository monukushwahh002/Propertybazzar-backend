import { Controller, Get, Post, Delete, Param, UseGuards, Req, HttpCode } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { FavoritesService } from "./favorites.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@ApiTags("Favorites")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("favorites")
export class FavoritesController {
  constructor(private favoritesService: FavoritesService) {}

  @Get()
  list(@Req() req: any) {
    return this.favoritesService.list(req.user.id);
  }

  @Post(":propertyId")
  add(@Param("propertyId") propertyId: string, @Req() req: any) {
    return this.favoritesService.add(req.user.id, propertyId);
  }

  @Delete(":propertyId")
  @HttpCode(204)
  remove(@Param("propertyId") propertyId: string, @Req() req: any) {
    return this.favoritesService.remove(req.user.id, propertyId);
  }
}

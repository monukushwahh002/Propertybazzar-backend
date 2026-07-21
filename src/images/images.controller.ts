import {
  Controller, Post, Delete, Param, UseInterceptors, UploadedFiles, HttpCode, UseGuards, Req,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { ApiTags, ApiConsumes, ApiBearerAuth } from "@nestjs/swagger";
import { ImagesService } from "./images.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { PropertiesService } from "../properties/properties.service";

@ApiTags("Images")
@Controller()
export class ImagesController {
  constructor(private imagesService: ImagesService, private propertiesService: PropertiesService) {}

  // multipart/form-data, field name: "images" (up to 10 files)
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SELLER", "AGENT", "BUILDER")
  @Post("properties/:id/images")
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(FilesInterceptor("images", 10))
  async uploadForProperty(@Param("id") id: string, @UploadedFiles() files: Array<Express.Multer.File>, @Req() req: any) {
    await this.propertiesService.assertOwnerOrAdmin(id, req.user);
    return this.imagesService.addToProperty(id, files);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SELLER", "AGENT", "BUILDER")
  @Delete("images/:imageId")
  @HttpCode(204)
  remove(@Param("imageId") imageId: string) {
    return this.imagesService.remove(imageId);
  }
}

import { Module } from "@nestjs/common";
import { ImagesController } from "./images.controller";
import { ImagesService } from "./images.service";
import { PropertiesModule } from "../properties/properties.module";

@Module({
  imports: [PropertiesModule],
  controllers: [ImagesController],
  providers: [ImagesService],
})
export class ImagesModule {}

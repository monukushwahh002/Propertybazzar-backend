import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CloudinaryService } from "../cloudinary/cloudinary.service";

@Injectable()
export class ImagesService {
  constructor(private prisma: PrismaService, private cloudinary: CloudinaryService) {}

  async addToProperty(propertyId: string, files: Array<{ buffer: Buffer }>) {
    if (!files?.length) throw new BadRequestException("No images provided");

    const uploads = await Promise.all(
      files.map((f) => this.cloudinary.uploadBuffer(f.buffer, `propertybazzar/${propertyId}`))
    );

    return this.prisma.$transaction(
      uploads.map((u) =>
        this.prisma.propertyImage.create({
          data: { url: u.secure_url, publicId: u.public_id, propertyId },
        })
      )
    );
  }

  async remove(imageId: string) {
    const image = await this.prisma.propertyImage.findUnique({ where: { id: imageId } });
    if (!image) throw new NotFoundException("Image not found");

    if (image.publicId) await this.cloudinary.destroy(image.publicId);
    await this.prisma.propertyImage.delete({ where: { id: imageId } });
  }
}

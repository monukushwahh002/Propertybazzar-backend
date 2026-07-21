import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class FavoritesService {
  constructor(private prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.favorite.findMany({
      where: { userId },
      include: { property: { include: { images: true } } },
    });
  }

  add(userId: string, propertyId: string) {
    return this.prisma.favorite.upsert({
      where: { userId_propertyId: { userId, propertyId } },
      update: {},
      create: { userId, propertyId },
    });
  }

  remove(userId: string, propertyId: string) {
    return this.prisma.favorite.deleteMany({ where: { userId, propertyId } });
  }
}

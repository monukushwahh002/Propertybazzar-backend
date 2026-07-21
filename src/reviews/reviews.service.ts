import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateReviewDto } from "./dto/create-review.dto";

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  listForProperty(propertyId: string) {
    return this.prisma.review.findMany({
      where: { propertyId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  upsert(propertyId: string, data: CreateReviewDto) {
    const { userId, ...rest } = data;
    return this.prisma.review.upsert({
      where: { userId_propertyId: { userId, propertyId } },
      update: rest,
      create: { ...rest, userId, propertyId },
    });
  }
}

import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreatePropertyDto, UpdatePropertyDto, ListPropertiesDto } from "./dto";

@Injectable()
export class PropertiesService {
  constructor(private prisma: PrismaService) {}

  async list(filters: ListPropertiesDto) {
    const {
      q, city, type, listingType, bhk,
      minPrice, maxPrice, sort = "newest",
      page = 1, pageSize = 12,
    } = filters;

    const where: any = { status: "VERIFIED" };
    if (city) where.city = city;
    if (type) where.type = type;
    if (listingType) where.listingType = listingType;
    if (bhk) where.bhk = bhk;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = minPrice;
      if (maxPrice) where.price.lte = maxPrice;
    }
    if (q && q.trim()) {
      const term = q.trim();
      where.OR = [
        { title: { contains: term, mode: "insensitive" } },
        { locality: { contains: term, mode: "insensitive" } },
        { city: { contains: term, mode: "insensitive" } },
        { address: { contains: term, mode: "insensitive" } },
      ];
    }

    const orderBy =
      sort === "price_asc" ? { price: "asc" as const } :
      sort === "price_desc" ? { price: "desc" as const } :
      sort === "ai_score" ? { aiScore: "desc" as const } :
      { createdAt: "desc" as const };

    const take = Math.min(pageSize, 50);
    const skip = (Math.max(page, 1) - 1) * take;

    const [items, total] = await Promise.all([
      this.prisma.property.findMany({
        where, orderBy, take, skip,
        include: { images: true, owner: { select: { id: true, name: true } }, reviews: { select: { rating: true } } },
      }),
      this.prisma.property.count({ where }),
    ]);

    return { items, total, page, pageSize: take };
  }

  // Powers the dashboard's "My Listings" — every property the current user owns,
  // newest first, with images and leads included so the UI can show real counts.
  listMine(ownerId: string) {
    return this.prisma.property.findMany({
      where: { ownerId },
      include: { images: true, leads: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async getById(id: string) {
    const property = await this.prisma.property.findUnique({
      where: { id },
      include: {
        images: true,
        reviews: true,
        owner: { select: { id: true, name: true, phone: true } },
      },
    });
    if (!property) throw new NotFoundException("Property not found");
    return property;
  }

  // Starts as PENDING — stays invisible to public listings until an admin verifies it.
  // ownerId comes from the authenticated session, not the request body.
  create(data: CreatePropertyDto, ownerId: string) {
    return this.prisma.property.create({ data: { ...data, ownerId } });
  }

  async update(id: string, data: UpdatePropertyDto) {
    await this.getById(id);
    return this.prisma.property.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.getById(id);
    await this.prisma.property.delete({ where: { id } });
  }

  async assertOwnerOrAdmin(id: string, user: { id: string; role: string }) {
    const property = await this.prisma.property.findUnique({ where: { id } });
    if (!property) throw new NotFoundException("Property not found");
    if (property.ownerId !== user.id && user.role !== "ADMIN") {
      throw new ForbiddenException("You don't own this listing");
    }
    return property;
  }
}

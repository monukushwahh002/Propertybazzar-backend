import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ScoringService } from "../scoring/scoring.service";

// NOTE: no role check yet — anyone can call this until auth/ADMIN role gating is added.
@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService, private scoring: ScoringService) {}

  listPropertiesByStatus(status: string = "PENDING") {
    return this.prisma.property.findMany({
      where: { status: status as any },
      include: { images: true, owner: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "asc" },
    });
  }

  async verifyProperty(id: string, approve: boolean) {
    const property = await this.prisma.property.findUnique({ where: { id } });
    if (!property) throw new NotFoundException("Property not found");

    if (!approve) {
      return this.prisma.property.update({ where: { id }, data: { status: "REJECTED" } });
    }

    const city = await this.prisma.city.findUnique({ where: { name: property.city } });
    const aiScore = this.scoring.computeAiScore(property, city, null);
    const priceForecast = this.scoring.computePriceForecast(property.price, city?.growthRate || 5);

    const verified = await this.prisma.property.update({
      where: { id },
      data: { status: "VERIFIED", aiScore, priceForecast },
    });

    if (city) {
      await this.prisma.city.update({ where: { id: city.id }, data: { propertyCount: { increment: 1 } } });
    }

    return verified;
  }

  // Real listing counts per user, merged via groupBy (same pattern as CitiesService) —
  // avoids an N+1 query per user in the admin user table.
  async listUsers() {
    const [users, counts] = await Promise.all([
      this.prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, isVerifiedAgent: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      this.prisma.property.groupBy({ by: ["ownerId"], _count: { _all: true } }),
    ]);
    const countMap = new Map(counts.map((c: any) => [c.ownerId, c._count._all]));
    return users.map((u) => ({ ...u, listingsCount: countMap.get(u.id) ?? 0 }));
  }

  async stats() {
    const [pending, verified, rejected, totalUsers] = await Promise.all([
      this.prisma.property.count({ where: { status: "PENDING" } }),
      this.prisma.property.count({ where: { status: "VERIFIED" } }),
      this.prisma.property.count({ where: { status: "REJECTED" } }),
      this.prisma.user.count(),
    ]);
    return { pending, verified, rejected, totalUsers };
  }
}

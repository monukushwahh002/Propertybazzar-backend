import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CitiesService {
  constructor(private prisma: PrismaService) {}

  // propertyCount is computed live from the Property table (grouped by city name)
  // rather than read from the stored City.propertyCount counter, so the homepage
  // and the all-cities page always reflect real listing counts with no manual sync.
  async list(limit?: number) {
    const [cities, counts] = await Promise.all([
      this.prisma.city.findMany(),
      this.prisma.property.groupBy({
        by: ["city"],
        where: { status: "VERIFIED" },
        _count: { _all: true },
      }),
    ]);

    const countMap = new Map(counts.map((c) => [c.city, c._count._all]));

    const merged = cities
      .map((city) => ({
        ...city,
        propertyCount: countMap.get(city.name) ?? 0,
      }))
      .sort((a, b) => b.propertyCount - a.propertyCount);

    return typeof limit === "number" && limit > 0 ? merged.slice(0, limit) : merged;
  }

  async stats() {
    const [totalProperties, verifiedProperties, totalAgents, totalCities, reviewAgg] = await Promise.all([
      this.prisma.property.count(),
      this.prisma.property.count({ where: { status: "VERIFIED" } }),
      this.prisma.user.count({ where: { role: "AGENT" } }),
      this.prisma.city.count(),
      this.prisma.review.aggregate({ _avg: { rating: true }, _count: { rating: true } }),
    ]);

    const verifiedRate = totalProperties ? Math.round((verifiedProperties / totalProperties) * 100) : 0;
    const totalReviews = reviewAgg._count.rating || 0;
    const avgRating = totalReviews ? Math.round((reviewAgg._avg.rating || 0) * 10) / 10 : null;

    return { totalProperties, verifiedProperties, totalAgents, totalCities, verifiedRate, avgRating, totalReviews };
  }
}

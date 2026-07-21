import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateLeadDto } from "./dto/create-lead.dto";

@Injectable()
export class LeadsService {
  constructor(private prisma: PrismaService) {}

  create(data: CreateLeadDto) {
    return this.prisma.lead.create({ data });
  }

  listForProperty(propertyId: string) {
    return this.prisma.lead.findMany({
      where: { propertyId },
      orderBy: { createdAt: "desc" },
    });
  }

  listForOwner(ownerId: string) {
    return this.prisma.lead.findMany({
      where: { property: { ownerId } },
      include: { property: { select: { id: true, title: true, price: true, city: true } } },
      orderBy: { createdAt: "desc" },
    });
  }
}

import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    const { passwordHash, ...rest } = user;
    return rest;
  }

  async updateProfile(id: string, data: { name?: string; phone?: string; city?: string }) {
    const user = await this.prisma.user.update({ where: { id }, data });
    const { passwordHash, ...rest } = user;
    return rest;
  }
}

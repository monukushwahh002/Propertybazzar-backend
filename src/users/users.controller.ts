import { Controller, Get, Patch, Param, Body, UseGuards, Req, NotFoundException } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { UsersService } from "./users.service";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@ApiTags("Users")
@Controller("users")
export class UsersController {
  constructor(private usersService: UsersService) {}

  // Declared before ":id" so "me" isn't swallowed as an id param.
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch("me")
  updateMe(@Req() req: any, @Body() data: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.id, data);
  }

  @Get(":id")
  async getById(@Param("id") id: string) {
    const user = await this.usersService.getById(id);
    if (!user) throw new NotFoundException("User not found");
    return user;
  }
}

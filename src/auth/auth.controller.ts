import { Controller, Post, Get, Body, Req, Res, UseGuards, HttpCode } from "@nestjs/common";
import type { Request, Response } from "express";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { JwtAuthGuard } from "./jwt-auth.guard";

const COOKIE_NAME = "pb_token";
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days — keep in sync with JWT_EXPIRES_IN

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE_MS,
  };
}

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post("register")
  async register(@Body() data: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const { token, user } = await this.authService.register(data);
    res.cookie(COOKIE_NAME, token, cookieOptions());
    return { user };
  }

  @Post("login")
  @HttpCode(200)
  async login(@Body() data: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { token, user } = await this.authService.login(data);
    res.cookie(COOKIE_NAME, token, cookieOptions());
    return { user };
  }

  @Post("logout")
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(COOKIE_NAME, { path: "/" });
    return { success: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  me(@Req() req: Request & { user: { id: string } }) {
    return this.authService.me(req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("change-password")
  @HttpCode(200)
  changePassword(@Req() req: Request & { user: { id: string } }, @Body() data: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, data);
  }
}

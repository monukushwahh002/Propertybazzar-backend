import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

// Reads the JWT from the httpOnly cookie (not an Authorization header — the frontend never
// touches the token directly, the browser sends the cookie automatically).
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const token = req.cookies?.["pb_token"];
    if (!token) throw new UnauthorizedException("Not logged in");

    try {
      const payload = await this.jwtService.verifyAsync(token, { secret: process.env.JWT_SECRET });
      req.user = { id: payload.sub, role: payload.role, email: payload.email, name: payload.name };
      return true;
    } catch (_err) {
      throw new UnauthorizedException("Session expired — please log in again");
    }
  }
}

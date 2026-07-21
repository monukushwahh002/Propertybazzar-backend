import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsIn, IsOptional, IsString, MinLength } from "class-validator";

export const SIGNUP_ROLES = ["BUYER", "AGENT", "BUILDER"]; // matches the frontend's signup role select

// No password here on purpose — there's no real auth yet (see backend README).
// This just finds-or-creates a User row by email so the frontend has a real id
// to use as ownerId/userId/buyerId everywhere else.
export class IdentifyUserDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ enum: SIGNUP_ROLES, default: "BUYER" })
  @IsOptional()
  @IsIn(SIGNUP_ROLES)
  role?: string;
}

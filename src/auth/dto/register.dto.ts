import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsIn, IsOptional, IsString, MinLength } from "class-validator";

// Matches the frontend's signup role select exactly — ADMIN is never self-service.
export const SIGNUP_ROLES = ["BUYER", "SELLER", "RENTER", "AGENT", "BUILDER"];

export class RegisterDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ enum: SIGNUP_ROLES, default: "BUYER" })
  @IsOptional()
  @IsIn(SIGNUP_ROLES)
  role?: string;
}

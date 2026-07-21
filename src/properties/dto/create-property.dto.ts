import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsArray, IsIn, IsInt, IsNumber, IsOptional, IsPositive, IsString, MinLength,
} from "class-validator";

export const POSSESSION_STATUSES = ["Ready to Move", "Under Construction"];

export const PROPERTY_TYPES = ["Apartment", "Villa", "Builder Floor", "Plot", "Commercial", "Penthouse"];
export const LISTING_TYPES = ["Buy", "Rent"];

// ownerId is no longer part of the request body — it comes from the authenticated
// session (req.user.id), set by JwtAuthGuard. See PropertiesController.create().
export class CreatePropertyDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  title: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  description: string;

  @ApiProperty({ enum: PROPERTY_TYPES })
  @IsIn(PROPERTY_TYPES)
  type: string;

  @ApiProperty({ enum: LISTING_TYPES })
  @IsIn(LISTING_TYPES)
  listingType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bhk?: string;

  @ApiProperty()
  @IsInt()
  @IsPositive()
  price: number;

  @ApiProperty()
  @IsInt()
  @IsPositive()
  areaSqft: number;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  city: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  locality: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  lat?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  lng?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reraNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  floor?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  facing?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiPropertyOptional({ enum: POSSESSION_STATUSES })
  @IsOptional()
  @IsString()
  possessionStatus?: string;
}

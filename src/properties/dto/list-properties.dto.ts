import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Min } from "class-validator";
import { LISTING_TYPES, PROPERTY_TYPES } from "./create-property.dto";

export class ListPropertiesDto {
  @ApiPropertyOptional({ description: "Free-text search across title, locality, city, address" })
  @IsOptional() @IsString() q?: string;

  @ApiPropertyOptional() @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional({ enum: PROPERTY_TYPES }) @IsOptional() @IsIn(PROPERTY_TYPES) type?: string;
  @ApiPropertyOptional({ enum: LISTING_TYPES }) @IsOptional() @IsIn(LISTING_TYPES) listingType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() bhk?: string;

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() minPrice?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() maxPrice?: number;

  @ApiPropertyOptional({ enum: ["newest", "price_asc", "price_desc", "ai_score"] })
  @IsOptional() @IsIn(["newest", "price_asc", "price_desc", "ai_score"])
  sort?: string;

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1) pageSize?: number;
}

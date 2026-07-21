import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsOptional } from "class-validator";

export class VerifyPropertyDto {
  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  approve?: boolean = true;
}

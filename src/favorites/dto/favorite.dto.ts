import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

// TODO: drop this and take userId from the session once auth exists.
export class FavoriteDto {
  @ApiProperty()
  @IsString()
  userId: string;
}

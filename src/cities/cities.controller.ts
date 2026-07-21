import { Controller, Get, Query } from "@nestjs/common";
import { ApiTags, ApiQuery } from "@nestjs/swagger";
import { CitiesService } from "./cities.service";

@ApiTags("Cities")
@Controller("cities")
export class CitiesController {
  constructor(private citiesService: CitiesService) {}

  @Get()
  @ApiQuery({ name: "limit", required: false, type: Number, description: "Max cities to return, e.g. 6 for the homepage strip" })
  list(@Query("limit") limit?: string) {
    const parsed = limit !== undefined ? parseInt(limit, 10) : undefined;
    return this.citiesService.list(Number.isFinite(parsed) ? (parsed as number) : undefined);
  }

  @Get("stats")
  stats() {
    return this.citiesService.stats();
  }
}

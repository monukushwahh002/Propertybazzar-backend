import { Controller, Get, Post, Param, Body } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ReviewsService } from "./reviews.service";
import { CreateReviewDto } from "./dto/create-review.dto";

@ApiTags("Reviews")
@Controller("properties/:propertyId/reviews")
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Get()
  listForProperty(@Param("propertyId") propertyId: string) {
    return this.reviewsService.listForProperty(propertyId);
  }

  @Post()
  create(@Param("propertyId") propertyId: string, @Body() data: CreateReviewDto) {
    return this.reviewsService.upsert(propertyId, data);
  }
}

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./prisma/prisma.module";
import { CloudinaryModule } from "./cloudinary/cloudinary.module";
import { ScoringModule } from "./scoring/scoring.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { PropertiesModule } from "./properties/properties.module";
import { ImagesModule } from "./images/images.module";
import { FavoritesModule } from "./favorites/favorites.module";
import { LeadsModule } from "./leads/leads.module";
import { ReviewsModule } from "./reviews/reviews.module";
import { CitiesModule } from "./cities/cities.module";
import { AdminModule } from "./admin/admin.module";
import { AiModule } from "./ai/ai.module";
import { HealthController } from "./health.controller";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    CloudinaryModule,
    ScoringModule,
    AuthModule,
    UsersModule,
    PropertiesModule,
    ImagesModule,
    FavoritesModule,
    LeadsModule,
    ReviewsModule,
    CitiesModule,
    AdminModule,
    AiModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}

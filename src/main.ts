import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import * as cookieParser from "cookie-parser";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());
  // credentials:true + an explicit origin (not "*") is required for the httpOnly auth
  // cookie to be sent/received cross-origin between the frontend and this API.
  app.enableCors({
    origin: [
      "http://localhost:3000",
      "https://propertybzr.com",
      "https://www.propertybzr.com",
      process.env.CLIENT_URL,
    ],
    credentials: true,
  });
  app.setGlobalPrefix("api");
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true })
  );

  const config = new DocumentBuilder()
    .setTitle("PropertyBazzar API")
    .setDescription(
      "PropertyBazzar backend — auth and payments are not wired in yet; every route currently takes userId/ownerId directly."
    )
    .setVersion("1.0")
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`PropertyBazzar backend listening on http://localhost:${port}/api`);
  console.log(`Swagger docs at http://localhost:${port}/api/docs`);
}
bootstrap();

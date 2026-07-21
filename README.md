# PropertyBazzar Backend (NestJS)

NestJS + Prisma (PostgreSQL) + Cloudinary + Gemini AI ("Aira"), structured as Modules → Controllers →
Services → DTOs, with Swagger docs — same pattern as the AdminController example you shared.

Real login/passwords are still not implemented (see below) — but `POST /users/identify` now lets the
frontend find-or-create a real `User` row by email, so listings/leads/favorites/reviews can attach a
real `ownerId`/`userId` instead of a placeholder.

**Auth guards and Razorpay are intentionally NOT implemented yet.** Every route that needs a user
takes `userId`/`ownerId` as a plain field (in the body or query) instead of reading it from a
session/guard. Every spot that needs updating once auth exists is marked with a `TODO` comment —
search the codebase for `TODO: replace` or `TODO: restrict` to find all of them. When you're ready:

1. Add a `JwtAuthGuard` + `RolesGuard` (the pattern from your sample code drops in cleanly here).
2. Add `@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles(...)` to the controllers listed below.
3. Swap `@Body("ownerId")` / `@Body("userId")` for reading `req.user.id` from the guard.

## Setup

```bash
npm install
cp .env.example .env        # fill in DATABASE_URL + Cloudinary keys
npx prisma generate
npx prisma migrate dev --name init
npm run seed                  # creates starter cities + one demo user
npm run start:dev             # http://localhost:5000/api (PORT is set in .env)
```

Swagger docs: `http://localhost:5000/api/docs`. Health check: `GET /api/health`.

## Project structure

```
src/
  main.ts                 # bootstrap: global prefix "api", validation pipe, Swagger
  app.module.ts            # wires up all feature modules
  prisma/                  # PrismaService (global)
  cloudinary/               # CloudinaryService (global)
  scoring/                  # AI score / price forecast formulas (global)
  users/                     # find-or-create by email (not auth — see Notes)
  properties/               # Controller + Service + DTOs
  images/                    # Cloudinary upload/delete for property images
  favorites/
  leads/
  reviews/
  cities/
  admin/                     # property verification — wide open, no role check yet
  ai/                         # Aira chat (Gemini, with a DB search tool)
prisma/schema.prisma          # Data model (no passwordHash/auth fields yet)
prisma/seed.js                 # Starter cities + demo user
```

## Routes (all under `/api`)

| Area | Routes |
|---|---|
| Users | `POST /users/identify` (find-or-create by email), `GET /users/:id` |
| Properties | `GET/POST /properties` (`GET` supports `q`, `city`, `type`, `listingType`, `bhk`, `minPrice`, `maxPrice`, `sort`, `page`, `pageSize`), `GET/PATCH/DELETE /properties/:id` |
| Images | `POST /properties/:id/images` (multipart, field `images`), `DELETE /images/:imageId` |
| Favorites | `GET /favorites?userId=`, `POST/DELETE /favorites/:propertyId` (body: `{ userId }`) |
| Leads | `POST /leads`, `GET /properties/:propertyId/leads` |
| Reviews | `GET/POST /properties/:propertyId/reviews` |
| Cities | `GET /cities`, `GET /cities/stats` |
| Admin | `GET /admin/properties?status=PENDING`, `PATCH /admin/properties/:id/verify` |
| Aira AI | `POST /ai/aira-chat` |

## What's missing on purpose (for later)

- **Auth** — no `JwtAuthGuard`/`RolesGuard`, no login/register. Controllers to guard once it exists:
  `PropertiesController` (create/update/delete), `ImagesController`, `FavoritesController`,
  `AdminController` (whole thing → `ADMIN` role).
- **Razorpay** — no `Payment` model, no payment module. Add a `payment` module the same way as the
  others (module/controller/service/dto) when ready.
- **Rate limiting** — add `@nestjs/throttler` before production.

## Notes

- `ScoringService.computeAiScore` / `computePriceForecast` are transparent formulas, not a trained
  model — good enough to ship now.
- `AiService.chat` returns a friendly fallback message if `GEMINI_API_KEY` isn't set.
- `UsersService.identify` is find-or-create by email with no password check — it exists purely so
  the frontend has a stable real `id` to attach to properties/leads/favorites/reviews. Swap it out
  once real auth (JWT + password) is built.
- `Property.amenities` (string array), `floor`, `facing`, and `possessionStatus` were added to match
  fields the frontend's add-listing form and property detail page already display.
- Validation uses `class-validator` DTOs + a global `ValidationPipe({ whitelist: true })` — unknown
  fields in request bodies are rejected automatically.

require("dotenv").config();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// growthRate is a manually curated YoY figure (update periodically); propertyCount is
// NOT stored here — it's computed live from real Property rows in CitiesService.list().
const CITIES = [
  { name: "Bangalore", growthRate: 31 },
  { name: "Hyderabad", growthRate: 38 },
  { name: "Mumbai", growthRate: 18 },
  { name: "Delhi NCR", growthRate: 27 },
  { name: "Gurgaon", growthRate: 24 },
  { name: "Pune", growthRate: 22 },
  { name: "Chennai", growthRate: 19 },
  { name: "Noida", growthRate: 26 },
  { name: "Kolkata", growthRate: 15 },
  { name: "Ahmedabad", growthRate: 21 },
];

function slug(name) {
  return name.toLowerCase().replace(/\s+/g, "-");
}

async function main() {
  for (const city of CITIES) {
    await prisma.city.upsert({
      where: { name: city.name },
      update: { growthRate: city.growthRate },
      create: {
        ...city,
        // Placeholder image so the UI has something to render immediately.
        // Replace with a real photo via Cloudinary and update City.imageUrl whenever you have one.
        imageUrl: `https://picsum.photos/seed/${slug(city.name)}/800/600`,
      },
    });
  }

  console.log(`Seeded ${CITIES.length} cities. Real user accounts are created via /auth/register now — no demo user is seeded.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

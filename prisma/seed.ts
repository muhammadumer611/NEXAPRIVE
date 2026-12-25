// Fills an empty database. It never overwrites content that is already there.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { categories, notebooks, projects, research, settings, technologies, websites } from "../src/content/seed-data";
import { factsSchema, sectionsSchema } from "../src/lib/schemas";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
if (await db.project.count()) {
  console.log("The database already has projects, so nothing was changed.");
} else {
  await db.$transaction(async (tx) => {
    await tx.category.createMany({ data: categories });
    await tx.technology.createMany({ data: technologies });
    for (const [i, { categories: c, technologies: t, images = [], sections = [], facts = [], ...p }] of projects.entries()) {
      await tx.project.create({ data: {
        ...p, order: (i + 1) * 10, published: true, sections: sectionsSchema.parse(sections), facts: factsSchema.parse(facts),
        categories: { connect: c.map((slug) => ({ slug })) }, technologies: { connect: t.map((name) => ({ name })) },
        images: { create: images.map((m, order) => ({ ...m, order })) },
      } });
    }
    await tx.notebook.createMany({ data: notebooks });
    await tx.website.createMany({ data: websites });
    await tx.researchSection.createMany({ data: research });
    await tx.siteSetting.createMany({ data: Object.entries(settings).map(([key, value]) => ({ key, value })) });
  }, { timeout: 60_000 });
  console.log(`Added ${projects.length} projects.`);
}
await db.$disconnect();

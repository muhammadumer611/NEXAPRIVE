import "server-only";
import { cache } from "react";
import { factsSchema, sectionsSchema } from "@/lib/schemas";
import { db } from "./db";

const include = {
  categories: { orderBy: { order: "asc" } }, technologies: { orderBy: { order: "asc" } },
  images: { orderBy: { order: "asc" }, select: { id: true, path: true, alt: true, width: true, height: true } },
} as const;
type Row = Awaited<ReturnType<typeof load>>[number];
const load = () => db.project.findMany({ where: { published: true }, include, orderBy: [{ tier: "asc" }, { order: "asc" }, { title: "asc" }] });

const view = (p: Row) => ({
  slug: p.slug, title: p.title, tagline: p.tagline, summary: p.summary, status: p.status, tier: p.tier,
  sourceUrl: p.sourceUrl, liveUrl: p.liveUrl, sourceNote: p.sourceNote, updatedAt: p.updatedAt,
  isPublic: Boolean(p.sourceUrl || p.liveUrl),
  categories: p.categories.map(({ slug, name }) => ({ slug, name })), technologies: p.technologies.map((t) => t.name),
  sections: sectionsSchema.catch([]).parse(p.sections), facts: factsSchema.catch([]).parse(p.facts),
  images: p.images.map((i) => ({ src: i.path ?? `/media/${i.id}`, alt: i.alt, width: i.width, height: i.height })),
});
export type Project = ReturnType<typeof view>;

export const getProjects = cache(async () => (await load()).map(view));
export const getProject = cache(async (slug: string) => (await getProjects()).find((p) => p.slug === slug) ?? null);
export const getCategories = cache(() => db.category.findMany({ orderBy: { order: "asc" } }));
export const getTechnologies = cache(() => db.technology.findMany({
  orderBy: [{ order: "asc" }, { name: "asc" }],
  include: { projects: { where: { published: true, sourceUrl: { not: null } }, select: { slug: true, title: true }, orderBy: [{ tier: "asc" }, { order: "asc" }] } },
}));
export const getNotebooks = cache(() => db.notebook.findMany({ where: { published: true }, orderBy: { order: "asc" } }));
export const getWebsites = cache(() => db.website.findMany({ where: { published: true }, orderBy: { order: "asc" } }));
export const getResearch = cache(() => db.researchSection.findMany({ where: { published: true }, orderBy: { order: "asc" } }));
export const getSettings = cache(async () => Object.fromEntries((await db.siteSetting.findMany()).map((s) => [s.key, s.value])) as Record<string, string | undefined>);

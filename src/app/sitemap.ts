import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { getCategories, getProjects } from "@/server/data";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, categories] = await Promise.all([getProjects(), getCategories()]);
  return [
    ...["", "/projects", "/research", "/skills", "/about", "/experiences", "/kaggle", "/contact"].map((p) => ({ url: env.SITE_URL + p })),
    ...categories.filter((c) => c.hasPage).map((c) => ({ url: `${env.SITE_URL}/expertise/${c.slug}` })),
    ...projects.filter((p) => p.isPublic || p.sections.length).map((p) => ({ url: `${env.SITE_URL}/projects/${p.slug}`, lastModified: p.updatedAt })),
  ];
}

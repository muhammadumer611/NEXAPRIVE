import type { Metadata } from "next";
import { Gallery } from "@/components/gallery";
import { getCategories, getProjects } from "@/server/data";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Projects", description: "Every project by Muhammad Umar: machine learning, generative AI, Android, web and coursework, with source links and status.", alternates: { canonical: "/projects" } };
export default async function Projects() {
  const [projects, categories] = await Promise.all([getProjects(), getCategories()]);
  const open = projects.filter((p) => p.isPublic).length;
  return (
    <div className="surface page">
      <header className="page-head"><h1>Projects</h1><p className="finding">Everything I have built, from a first database app to final-year research. {open} of {projects.length} have public source code or a live site.</p></header>
      <Gallery categories={categories.map(({ slug, name }) => ({ slug, name }))} projects={projects.map(({ slug, title, tagline, summary, status, images, isPublic, categories: c, technologies, tier }) => ({ slug, title, tagline, summary, status, images, isPublic, categories: c, technologies, tier }))} />
    </div>
  );
}

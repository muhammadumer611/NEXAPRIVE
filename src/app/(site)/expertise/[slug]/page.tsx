import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GitHubPresence } from "@/components/github";
import { Pipeline } from "@/components/pipeline";
import { ProjectCard, ProjectRow } from "@/components/project-card";
import { getCategories, getNotebooks, getProjects } from "@/server/data";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getCategories()).find((c) => c.slug === slug && c.hasPage);
export const generateStaticParams = async () => (await getCategories()).filter((c) => c.hasPage).map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find((await params).slug);
  return c ? { title: c.name, description: `${c.name} projects by Muhammad Umar. ${c.intro}`, alternates: { canonical: `/expertise/${c.slug}` } } : {};
}
export default async function Expertise({ params }: Props) {
  const c = await find((await params).slug);
  if (!c) notFound();
  const [all, categories, notebooks] = await Promise.all([getProjects(), getCategories(), getNotebooks()]);
  const mine = all.filter((p) => p.categories.some((x) => x.slug === c.slug));
  const main = mine.filter((p) => p.tier !== "COLLECTION"), small = mine.filter((p) => p.tier === "COLLECTION");
  const tools = [...new Set(mine.filter((p) => p.isPublic).flatMap((p) => p.technologies))];
  const pages = categories.filter((x) => x.hasPage), next = pages[(pages.findIndex((x) => x.slug === c.slug) + 1) % pages.length]!;
  return (
    <div className="surface page">
      <header className="page-head"><h1>{c.name}</h1><p className="finding">{c.intro}</p></header>
      <div className="intro-split">
        <div className="prose">{c.body.split(/\n\n+/).filter(Boolean).map((t) => <p key={t}>{t}</p>)}</div>
        {tools.length ? <div><h2>Used in public projects</h2><ul className="tags">{tools.map((t) => <li key={t}>{t}</li>)}</ul></div> : null}
      </div>
      {c.slug === "deep-learning" ? <section className="tier" aria-labelledby="pipe"><h2 id="pipe">How the research works</h2><Pipeline /><p className="after"><Link className="arrow" href="/research">Read the full research page</Link></p></section> : null}
      {main.length ? <section className="tier" aria-labelledby="mine"><h2 id="mine">Projects</h2><div className="grid-cards" data-tier={main.length < 3 ? "FEATURED" : "SELECTED"}>{main.map((p) => <ProjectCard key={p.slug} project={p} />)}</div></section> : null}
      {small.length ? <section className="tier" aria-labelledby="small"><h2 id="small">Smaller and unpublished work</h2><ul className="rows">{small.map((p) => <ProjectRow key={p.slug} project={p} />)}</ul></section> : null}
      {c.slug === "data-science" ? <p className="after"><Link className="arrow" href="/kaggle">Open the {notebooks.length} notebooks</Link></p> : null}
      {c.slug === "web-development" ? <section className="tier" aria-labelledby="repos"><h2 id="repos">Recent repositories</h2><GitHubPresence /></section> : null}
      <nav className="next" aria-label="Next field"><p>Next</p><Link href={`/expertise/${next.slug}`}>{next.name}</Link></nav>
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import { ProjectCard } from "@/components/project-card";
import { getProjects, getWebsites } from "@/server/data";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Digital experiences", description: "Websites and web applications by Muhammad Umar, with screenshots, technologies and links.", alternates: { canonical: "/experiences" } };
export default async function Experiences() {
  const [websites, projects] = await Promise.all([getWebsites(), getProjects()]);
  const runnable = projects.filter((p) => p.sourceUrl && !p.liveUrl && p.images.length && p.categories.some((c) => c.slug === "web-development" || c.slug === "generative-ai") && p.tier !== "COLLECTION");
  return (
    <div className="surface page">
      <header className="page-head"><h1>Digital experiences</h1><p className="finding">Sites you can visit now, and applications you can run from their source.</p></header>
      {websites.map((w) => (
        <section key={w.id} className="live" aria-label={w.title}>
          <a href={w.url} className="showpiece" aria-label={`Visit ${w.title}`} data-lit><div className="media">{w.image ? <Image src={w.image} alt={`Screenshot of ${w.title}`} width={1440} height={900} sizes="(min-width: 900px) 58vw, 100vw" preload /> : null}</div></a>
          <div><h2>{w.title}</h2><p className="dim">{w.summary}</p>{w.technologies ? <p className="note">{w.technologies}</p> : null}<p className="actions"><a className="primary" href={w.url}>Visit the site</a>{w.sourceUrl ? <a href={w.sourceUrl}>View the source</a> : null}</p></div>
        </section>
      ))}
      <section className="tier" aria-labelledby="run"><h2 id="run">Run them yourself</h2><p className="dim">These are not deployed. The screenshots come from the real applications, running on a local machine.</p><div className="grid-cards" data-tier="SELECTED">{runnable.map((p) => <ProjectCard key={p.slug} project={p} />)}</div></section>
    </div>
  );
}

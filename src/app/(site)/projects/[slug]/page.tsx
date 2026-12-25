import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChurnChart } from "@/components/churn-chart";
import { Source } from "@/components/project-card";
import { ProjectMedia } from "@/components/project-media";
import { site, statusLabel } from "@/lib/site";
import { getProject, getProjects } from "@/server/data";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getProjects()).map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.summary.slice(0, 300), alternates: { canonical: `/projects/${p.slug}` }, robots: p.isPublic || p.sections.length ? undefined : { index: false } };
}
export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const all = (await getProjects()).filter((x) => x.tier !== "COLLECTION" || x.slug === p.slug);
  const next = all[(all.findIndex((x) => x.slug === p.slug) + 1) % all.length];
  const tall = !!p.images[0] && p.images[0].height > p.images[0].width * 1.6;
  const work = { "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.summary, author: { "@type": "Person", name: site.name }, ...(p.sourceUrl ? { url: p.sourceUrl } : {}) };
  return (
    <article className="surface page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(work).replace(/</g, "\\u003c") }} />
      <header className="page-head">
        <p><Link className="back" href="/projects">All projects</Link></p>
        <h1>{p.title}</h1><p className="finding">{p.tagline}</p>
        <p className="meta"><span>{statusLabel[p.status]}</span>{p.categories.map((c) => <span key={c.slug}>{c.name}</span>)}<Source isPublic={p.isPublic} /></p>
      </header>
      <ProjectMedia project={p} sizes="100vw" priority />
      <div className="detail">
        <div>
          <p className="finding">{p.summary}</p>
          {p.sourceUrl || p.liveUrl ? <p className="actions">{p.liveUrl ? <a className="primary" href={p.liveUrl}>Visit the live site</a> : null}{p.sourceUrl ? <a className={p.liveUrl ? "" : "primary"} href={p.sourceUrl}>View the source on GitHub</a> : null}</p> : null}
          {p.sourceNote ? <p className="caveat">{p.sourceNote}</p> : null}
          {p.slug === "telco-customer-churn" ? <ChurnChart /> : null}
          {p.sections.map((s) => <section key={s.title} className="prose"><h2>{s.title}</h2>{s.body.split(/\n\n+/).map((t) => <p key={t}>{t}</p>)}</section>)}
          {p.slug === "radtrust" ? <p className="actions"><Link className="primary" href="/research">Read the research</Link></p> : null}
        </div>
        {p.facts.length || p.technologies.length ? (
          <aside>
            {p.facts.length ? <><h2>Evidence</h2><dl className="facts">{p.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd><a href={f.url}>{f.value}</a></dd></div>)}</dl></> : null}
            {p.technologies.length ? <><h2>Built with</h2><ul className="tags">{p.technologies.map((t) => <li key={t}>{t}</li>)}</ul></> : null}
          </aside>
        ) : null}
      </div>
      {!tall && p.images.length > 1 ? <div className="more-images">{p.images.slice(1).map((i) => <figure key={i.src}><Image src={i.src} alt={i.alt} width={i.width} height={i.height} sizes="(min-width: 900px) 70vw, 100vw" /><figcaption>{i.alt}</figcaption></figure>)}</div> : null}
      {next && next.slug !== p.slug ? <nav className="next" aria-label="Next project"><p>Next project</p><Link href={`/projects/${next.slug}`}>{next.title}</Link></nav> : null}
    </article>
  );
}

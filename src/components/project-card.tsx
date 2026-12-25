import Link from "next/link";
import { statusLabel } from "@/lib/site";
import type { Project } from "@/server/data";
import { ProjectMedia } from "./project-media";

export type CardProject = Pick<Project, "slug" | "title" | "tagline" | "status" | "images" | "isPublic" | "categories" | "technologies" | "tier" | "summary">;
export function Source({ isPublic }: { isPublic: boolean }) {
  return <span className="source" data-public={isPublic}>{isPublic ? "Public" : "Source not public yet"}</span>;
}
export function ProjectCard({ project: p, large, priority }: { project: CardProject; large?: boolean; priority?: boolean }) {
  return (
    <article className="card" data-lit data-large={large}>
      <ProjectMedia project={p} sizes={priority ? "100vw" : large ? "(min-width: 900px) 50vw, 100vw" : "(min-width: 900px) 33vw, 100vw"} priority={priority} />
      <div className="card-text">
        <h3><Link href={`/projects/${p.slug}`}>{p.title}</Link></h3>
        <p>{p.tagline}</p>
        <p className="meta"><span>{statusLabel[p.status]}</span><span>{p.categories[0]?.name}</span><Source isPublic={p.isPublic} /></p>
      </div>
    </article>
  );
}
export function ProjectRow({ project: p }: { project: CardProject }) {
  return (
    <li className="row"><h3><Link href={`/projects/${p.slug}`}>{p.title}</Link></h3><p>{p.summary}</p><p className="meta"><span>{p.isPublic ? statusLabel[p.status] : ""}</span><Source isPublic={p.isPublic} /></p></li>
  );
}

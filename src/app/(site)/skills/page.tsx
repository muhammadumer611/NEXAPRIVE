import type { Metadata } from "next";
import Link from "next/link";
import { getTechnologies } from "@/server/data";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Skills", description: "The languages, frameworks and tools Muhammad Umar uses, each linked to a public project that shows it.", alternates: { canonical: "/skills" } };
export default async function Skills() {
  const all = await getTechnologies();
  const proven = Object.entries(Object.groupBy(all.filter((t) => !t.learning && t.projects.length), (t) => t.group));
  const learning = all.filter((t) => t.learning);
  return (
    <div className="surface page">
      <header className="page-head"><h1>Skills</h1><p className="finding">No percentages or star ratings. Each skill links to public code where I used it, so you can judge for yourself.</p></header>
      {proven.map(([group, list]) => (
        <section key={group} className="skills" aria-label={group}>
          <h2>{group}</h2>
          <ul>{list!.map((t) => <li key={t.id}><h3>{t.name}</h3><p>{t.projects.map((p) => <Link key={p.slug} href={`/projects/${p.slug}`}>{p.title}</Link>)}</p></li>)}</ul>
        </section>
      ))}
      {learning.length ? <section className="skills"><h2>Learning now</h2><div><p className="dim">I am studying or experimenting with these. They have no public project behind them yet.</p><ul className="tags" data-learning>{learning.map((t) => <li key={t.id}>{t.name}</li>)}</ul></div></section> : null}
    </div>
  );
}

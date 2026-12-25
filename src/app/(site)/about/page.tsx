import type { Metadata } from "next";
import Link from "next/link";
import { GitHubPresence } from "@/components/github";
import { Portrait } from "@/components/portrait";
import { site } from "@/lib/site";
import { getSettings } from "@/server/data";

export const revalidate = 3600;
export const metadata: Metadata = { title: "About", description: "Muhammad Umar is a software engineering student at the University of Lahore who moved from Android apps to AI engineering and research.", alternates: { canonical: "/about" } };
const path = [
  { title: "Android", text: "Kotlin apps for money, tailoring and attendance.", href: "/expertise/android" },
  { title: "Backends and web", text: "APIs, databases and management systems.", href: "/expertise/web-development" },
  { title: "Data and machine learning", text: "Notebooks that compare models with a baseline.", href: "/expertise/ai-machine-learning" },
  { title: "Generative AI", text: "Applications built around language models.", href: "/expertise/generative-ai" },
  { title: "Research", text: "Measuring when AI invents findings.", href: "/research" },
];
export default async function About() {
  const s = await getSettings();
  return (
    <div className="surface page">
      <header className="page-head with-portrait"><h1>From apps to the question behind them</h1><Portrait sizes="(min-width: 900px) 34vw, 80vw" /></header>
      <div className="intro-split">
        <div className="prose">{(s.aboutBody ?? "").split(/\n\n+/).filter(Boolean).map((t) => <p key={t}>{t}</p>)}{s.lookingFor ? <><h2>What I am looking for</h2><p>{s.lookingFor}</p></> : null}</div>
        <dl className="facts plain"><div><dt>Name</dt><dd>{site.name}</dd></div><div><dt>Studying</dt><dd>BS Software Engineering, University of Lahore, Sargodha Campus</dd></div><div><dt>Research</dt><dd>{site.researchTitle}</dd></div><div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div><div><dt>Profiles</dt><dd><a href={site.github}>GitHub</a> <a href={site.linkedin}>LinkedIn</a></dd></div></dl>
      </div>
      <section className="tier" aria-labelledby="path"><h2 id="path">How one thing led to the next</h2><ol className="path">{path.map((x) => <li key={x.title}><h3><Link href={x.href}>{x.title}</Link></h3><p>{x.text}</p></li>)}</ol></section>
      <section className="tier" aria-labelledby="gh"><h2 id="gh">On GitHub</h2><GitHubPresence /></section>
    </div>
  );
}

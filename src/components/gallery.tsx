"use client";

import { Search } from "lucide-react";
import { AnimatePresence, LayoutGroup, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useMemo, useState } from "react";
import { type CardProject, ProjectCard, ProjectRow } from "./project-card";

/** The animation code is large, so it loads when someone first reaches for a filter. */
const features = () => new Promise<void>((go) => {
  const events = ["pointermove", "pointerdown", "focusin", "keydown"] as const;
  const first = () => { for (const e of events) window.removeEventListener(e, first); go(); };
  for (const e of events) window.addEventListener(e, first, { passive: true });
}).then(() => import("motion/react")).then((x) => x.domMax);
const sections = [["FEATURED", "Major projects"], ["SELECTED", "More work"], ["COLLECTION", "Coursework and projects still to publish"]] as const;

export function Gallery({ projects, categories }: { projects: CardProject[]; categories: { slug: string; name: string }[] }) {
  const [query, setQuery] = useState(""), [category, setCategory] = useState("");
  useEffect(() => {
    const read = () => { const p = new URLSearchParams(window.location.search); setQuery(p.get("q") ?? ""); setCategory(p.get("category") ?? ""); };
    read(); window.addEventListener("popstate", read); return () => window.removeEventListener("popstate", read);
  }, []);
  const change = (q: string, c: string) => {
    setQuery(q); setCategory(c);
    const p = new URLSearchParams(); if (q) p.set("q", q); if (c) p.set("category", c);
    window.history.replaceState(null, "", p.size ? `?${p}` : window.location.pathname);
  };
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return projects.filter((p) => (!category || p.categories.some((c) => c.slug === category)) && words.every((w) => [p.title, p.tagline, p.summary, ...p.technologies, ...p.categories.map((c) => c.name)].join(" ").toLowerCase().includes(w)));
  }, [projects, query, category]);
  return (
    <LazyMotion features={features} strict><MotionConfig reducedMotion="user" transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}>
      <div className="filters">
        <label className="search"><Search size={18} aria-hidden="true" /><span className="sr">Search projects</span><input type="search" value={query} placeholder="Search by name or technology" onChange={(e) => change(e.target.value, category)} /></label>
        <div className="chips" role="group" aria-label="Filter by category">
          {[{ slug: "", name: "All" }, ...categories].map((c) => <button key={c.slug} type="button" aria-pressed={category === c.slug} onClick={() => change(query, c.slug)}>{c.name}</button>)}
        </div>
      </div>
      <p className="note" role="status">{shown.length === 1 ? "1 project" : `${shown.length} projects`}</p>
      {shown.length ? null : <p className="empty">No project matches that. <button type="button" className="text-button" onClick={() => change("", "")}>Clear the search</button></p>}
      <LayoutGroup>
        {sections.map(([tier, title]) => {
          const list = shown.filter((p) => p.tier === tier);
          if (!list.length) return null;
          return (
            <section key={tier} className="tier" aria-labelledby={tier}>
              <h2 id={tier}>{title}</h2>
              {tier === "COLLECTION" ? <ul className="rows">{list.map((p) => <ProjectRow key={p.slug} project={p} />)}</ul> : (
                <div className="grid-cards" data-tier={tier}>
                  <AnimatePresence initial={false} mode="popLayout">
                    {list.map((p, i) => <m.div key={p.slug} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ProjectCard project={p} large={tier === "FEATURED"} priority={tier === "FEATURED" && !i} /></m.div>)}
                  </AnimatePresence>
                </div>
              )}
            </section>
          );
        })}
      </LayoutGroup>
    </MotionConfig></LazyMotion>
  );
}

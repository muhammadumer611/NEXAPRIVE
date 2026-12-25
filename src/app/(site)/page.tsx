import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChurnChart } from "@/components/churn-chart";
import { Claim } from "@/components/claim";
import { GitHubPresence } from "@/components/github";
import { Portrait } from "@/components/portrait";
import { ProjectMedia } from "@/components/project-media";
import { Reading } from "@/components/reading";
import { claims } from "@/content/claims";
import { env } from "@/lib/env";
import { site } from "@/lib/site";
import { getCategories, getNotebooks, getProjects, getSettings, getWebsites } from "@/server/data";

export const revalidate = 3600;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [projects, categories, settings, websites, notebooks] = await Promise.all([getProjects(), getCategories(), getSettings(), getWebsites(), getNotebooks()]);
  const featured = projects.filter((p) => p.tier === "FEATURED" && !["radtrust", "telco-customer-churn"].includes(p.slug));
  const churn = projects.find((p) => p.slug === "telco-customer-churn"), radtrust = projects.find((p) => p.slug === "radtrust");
  const [lead, ...rest] = [...featured].sort((a, b) => Number(b.slug === "roomify-studio") - Number(a.slug === "roomify-studio"));
  const website = websites[0];
  const person = { "@context": "https://schema.org", "@type": "Person", name: site.name, email: `mailto:${site.email}`, image: new URL("/umar.webp", env.SITE_URL).href, jobTitle: "AI Engineer and independent developer", brand: site.brand, sameAs: [site.github, site.linkedin] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <section className="hero">
        <p className="hero-word" aria-hidden="true">{site.brand}</p>
        <Portrait sizes="(min-width: 900px) 46vw, 90vw" />
        <div className="hero-text">
          <h1><span>Engineering Intelligence.</span> <span>Building What&rsquo;s Next.</span></h1>
          <div className="hero-foot">
            <p className="lede">{settings.heroIntro}</p>
            <p className="actions"><Link className="primary" href="/projects">See the projects</Link><Link href="/research">Read the research</Link></p>
          </div>
        </div>
      </section>

      {lead ? (
        <section className="wide" aria-labelledby="lead">
          <Link href={`/projects/${lead.slug}`} className="showpiece" aria-label={`Open ${lead.title}`} data-lit><ProjectMedia project={lead} sizes="100vw" /></Link>
          <div className="split"><h2 id="lead"><Link href={`/projects/${lead.slug}`}>{lead.title}</Link></h2><div><p className="finding">{lead.tagline}.</p><p className="dim">{lead.summary}</p></div></div>
        </section>
      ) : null}

      {churn ? (
        <section className="surface entry" aria-labelledby="churn">
          <div className="body">
            <h2 id="churn"><Link href="/projects/telco-customer-churn">Telco Customer Churn</Link></h2>
            <p className="finding">My best model beats guessing by <Claim claim={claims.best}>8.8 points</Claim>. It still misses <Claim claim={claims.recall}>about half</Claim> of the customers who leave.</p>
            <ChurnChart />
            <div className="prose"><p>I trained five classifiers on <Claim claim={claims.records}>7,043 customer records</Claim>. One column was read as text, which gave the models <Claim claim={claims.columns}>6,560 columns</Claim>. I plan to fix that and run the comparison again.</p></div>
          </div>
        </section>
      ) : null}

      <section className="panels" aria-label="More featured projects">
        {rest.map((p) => (
          <article key={p.slug} className="case" data-lit data-phones={p.slug === "attendu"}>
            <div className="case-text"><h2><Link href={`/projects/${p.slug}`}>{p.title}</Link></h2><p className="finding">{p.tagline}.</p><p className="dim">{p.summary}</p></div>
            <ProjectMedia project={p} sizes="(min-width: 900px) 50vw, 100vw" />
          </article>
        ))}
      </section>

      {radtrust ? (
        <section className="surface entry" aria-labelledby="research">
          <h2 id="research">When AI reads an <span className="keep">X-ray</span>, how much is true?</h2>
          <div className="split-text"><p className="finding">My final-year team is <Claim claim={claims.research}>measuring</Claim> how often AI-written reports say things the image does not show.</p><p className="dim">{site.researchTitle}<br /><Link className="arrow" href="/research">Enter the research laboratory</Link></p></div>
          <Reading />
        </section>
      ) : null}

      <section className="surface entry" aria-labelledby="expertise">
        <h2 id="expertise">What I work on</h2>
        <ul className="fields">
          {categories.filter((c) => c.hasPage).map((c) => {
            const list = projects.filter((p) => p.categories.some((x) => x.slug === c.slug));
            return <li key={c.slug}><Link href={`/expertise/${c.slug}`}><span className="field-name">{c.name}</span><span className="dim">{c.intro}</span><span className="count">{list.length} projects</span></Link></li>;
          })}
        </ul>
      </section>

      {website?.image ? (
        <section className="surface entry" aria-labelledby="live">
          <div className="live">
            <a href={website.url} className="showpiece" aria-label={`Visit ${website.title}`} data-lit><div className="media"><Image src={website.image} alt={`Screenshot of ${website.title}`} width={1440} height={900} sizes="(min-width: 900px) 58vw, 100vw" /></div></a>
            <div><h2 id="live">Live on the web</h2><p className="finding">{website.title}</p><p className="dim">{website.summary}</p><p><Link className="arrow" href="/experiences">See all digital experiences</Link></p></div>
          </div>
        </section>
      ) : null}

      <section className="surface entry" aria-labelledby="code">
        <h2 id="code">Read the code</h2>
        <GitHubPresence />
        <p className="after"><Link className="arrow" href="/kaggle">{notebooks.length} data science notebooks, with their scores</Link></p>
      </section>
    </>
  );
}

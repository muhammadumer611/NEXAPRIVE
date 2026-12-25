import Link from "next/link";
import { site } from "@/lib/site";
import { getCategories } from "@/server/data";
import { Backdrop } from "./backdrop";
import { Effects } from "./effects";
import { Menu } from "./menu";

export const Wordmark = () => <Link href="/" className="wordmark" aria-label="NEXAPRIVE, home">NEXAPRIVE<span aria-hidden="true" /></Link>;

export async function Shell({ children }: { children: React.ReactNode }) {
  const expertise = (await getCategories()).filter((c) => c.hasPage).map((c) => ({ href: `/expertise/${c.slug}`, label: c.name }));
  const groups = [
    { title: "Work", items: [{ href: "/projects", label: "All projects" }, { href: "/experiences", label: "Digital experiences" }, { href: "/research", label: "Research laboratory" }, { href: "/kaggle", label: "Notebooks and Kaggle" }] },
    { title: "Expertise", items: expertise },
    { title: "Me", items: [{ href: "/about", label: "About me" }, { href: "/skills", label: "My skills" }, { href: "/contact", label: "Contact" }] },
  ];
  return (
    <>
      <Backdrop />
      <a className="skip" href="#main">Skip to content</a>
      <header className="bar">
        <Wordmark />
        <nav aria-label="Main" className="bar-links"><Link href="/projects">Projects</Link><Link href="/research">Research</Link><Link href="/skills">Skills</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link></nav>
        <Menu groups={groups} />
      </header>
      <main id="main">{children}</main>
      <footer className="foot">
        <div className="foot-top">
          <h2><Link href="/contact">Have an interesting problem? Write to me.</Link></h2>
          <p><a href={`mailto:${site.email}`}>{site.email}</a><a href={site.github}>GitHub</a><a href={site.linkedin}>LinkedIn</a></p>
        </div>
        <nav aria-label="Footer">{groups.map((g) => <div key={g.title}><h3>{g.title}</h3><ul>{g.items.map((i) => <li key={i.href}><Link href={i.href}>{i.label}</Link></li>)}</ul></div>)}</nav>
        <p className="note">NEXAPRIVE is the independent work of Muhammad Umar. It is not a registered company.</p>
      </footer>
      <Effects />
    </>
  );
}

import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Write to Muhammad Umar about AI engineering, research or a software project.", alternates: { canonical: "/contact" } };
export default function Contact() {
  return (
    <div className="surface page contact">
      <header className="page-head"><h1>Have an interesting problem? Write to me.</h1><p className="finding">Your message comes straight to me.</p>
        <dl className="facts plain"><div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div><div><dt>GitHub</dt><dd><a href={site.github}>{site.githubUser}</a></dd></div><div><dt>LinkedIn</dt><dd><a href={site.linkedin}>Muhammad Umar</a></dd></div></dl>
      </header>
      <ContactForm />
    </div>
  );
}

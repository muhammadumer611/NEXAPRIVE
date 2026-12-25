import Link from "next/link";
import { Wordmark } from "@/components/shell";
import { requireOwner } from "@/server/auth";
import { signOut } from "../actions";
export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  const links = [["", "Overview"], ["/projects", "Projects"], ["/messages", "Messages"], ["/content/websites", "Websites"], ["/content/notebooks", "Notebooks"], ["/content/research", "Research"], ["/content/technologies", "Technologies"], ["/content/categories", "Categories"], ["/settings", "Site text"]] as const;
  return (
    <div className="desk">
      <header><Wordmark /><nav aria-label="Admin">{links.map(([h, l]) => <Link key={h} href={`/admin${h}`}>{l}</Link>)}</nav><p><Link href="/">View the site</Link></p><form action={signOut}><button className="text-button">Sign out</button></form></header>
      <main>{children}</main>
    </div>
  );
}

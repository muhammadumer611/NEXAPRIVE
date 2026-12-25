import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/shell";
export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() {
  return <Shell><div className="surface page"><header className="page-head"><h1>There is no evidence of this page</h1><p className="finding">The address may be wrong, or the page may have moved.</p><p className="actions"><Link className="primary" href="/projects">See the projects</Link><Link href="/">Go to the home page</Link></p></header></div></Shell>;
}

import Link from "next/link";
import { statusLabel } from "@/lib/site";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
export default async function ProjectList() {
  await requireOwner();
  const list = await db.project.findMany({ orderBy: [{ tier: "asc" }, { order: "asc" }], select: { id: true, title: true, status: true, tier: true, published: true, sourceUrl: true, liveUrl: true } });
  return <><div className="head"><h1>Projects</h1><Link className="primary" href="/admin/projects/new">Add a project</Link></div><div className="scroll"><table><thead><tr><th>Project</th><th>Shown as</th><th>Status</th><th>Source</th><th>On the site</th></tr></thead><tbody>{list.map((p) => <tr key={p.id}><td><Link href={`/admin/projects/${p.id}`}>{p.title}</Link></td><td>{p.tier.toLowerCase()}</td><td>{statusLabel[p.status]}</td><td>{p.sourceUrl || p.liveUrl ? "Public" : "Not public"}</td><td>{p.published ? "Yes" : "Draft"}</td></tr>)}</tbody></table></div></>;
}

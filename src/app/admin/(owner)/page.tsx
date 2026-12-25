import Link from "next/link";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
export default async function Overview() {
  await requireOwner();
  const [live, drafts, unread, noSource, noImage] = await Promise.all([db.project.count({ where: { published: true } }), db.project.count({ where: { published: false } }), db.contactMessage.count({ where: { readAt: null, archivedAt: null } }), db.project.findMany({ where: { sourceUrl: null, liveUrl: null }, orderBy: { title: "asc" }, select: { id: true, title: true } }), db.project.findMany({ where: { images: { none: {} }, tier: { not: "COLLECTION" } }, select: { id: true, title: true } })]);
  const list = (items: { id: string; title: string }[]) => <ul className="plain-list">{items.map((p) => <li key={p.id}><Link href={`/admin/projects/${p.id}`}>{p.title}</Link></li>)}</ul>;
  return <><h1>Overview</h1><p>{live} projects are on the site, and {drafts} are drafts. <Link href="/admin/messages">{unread} unread messages</Link>.</p><div className="columns"><section><h2>Without public proof</h2><p className="dim">Add a source or live link, and the site stops marking them as unpublished.</p>{list(noSource)}</section><section><h2>Without a screenshot</h2><p className="dim">These show a drawn cover for now.</p>{list(noImage)}</section></div></>;
}

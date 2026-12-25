import Link from "next/link";
import { DeleteButton } from "@/components/admin/forms";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
import { deleteMessage, markMessage } from "../../actions";
const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" });
export default async function Messages({ searchParams }: { searchParams: Promise<{ archived?: string }> }) {
  await requireOwner();
  const archived = (await searchParams).archived === "1";
  const list = await db.contactMessage.findMany({ where: { archivedAt: archived ? { not: null } : null }, orderBy: { createdAt: "desc" }, take: 200 });
  return <><div className="head"><h1>{archived ? "Archived messages" : "Messages"}</h1><Link href={archived ? "/admin/messages" : "/admin/messages?archived=1"}>{archived ? "Show the inbox" : "Show archived"}</Link></div>{list.length ? null : <p className="dim">{archived ? "Nothing is archived." : "No messages yet. New ones from the contact form appear here."}</p>}{list.map((m) => <article key={m.id} className="message" data-unread={!m.readAt}><h2>{m.subject}</h2><p className="dim">{m.name}, <a href={`mailto:${m.email}`}>{m.email}</a>, {when.format(m.createdAt)}</p><p className="message-text">{m.message}</p><div className="form-end"><form action={markMessage.bind(null, m.id, m.readAt ? "unread" : "read")}><button className="text-button">Mark as {m.readAt ? "unread" : "read"}</button></form><form action={markMessage.bind(null, m.id, archived ? "restore" : "archive")}><button className="text-button">{archived ? "Move to inbox" : "Archive"}</button></form><DeleteButton what="this message" action={deleteMessage.bind(null, m.id)} /></div></article>)}</>;
}

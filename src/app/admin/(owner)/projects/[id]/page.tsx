import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton, type Field, ProjectForm, UploadForm } from "@/components/admin/forms";
import { factsSchema, sectionsSchema } from "@/lib/schemas";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
import { deleteImage, deleteProject, makeCover, saveProject, uploadImage } from "../../../actions";

export default async function EditProject({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireOwner();
  const { id } = await params, isNew = id === "new";
  const [p, categories, technologies] = await Promise.all([isNew ? null : db.project.findUnique({ where: { id }, include: { categories: true, technologies: true, images: { orderBy: { order: "asc" }, omit: { data: true } } } }), db.category.findMany({ orderBy: { order: "asc" } }), db.technology.findMany({ orderBy: { order: "asc" } })]);
  if (!isNew && !p) notFound();
  const fields: Field[] = [
    { name: "title", label: "Name", value: p?.title }, { name: "slug", label: "Address", hint: "Used in the link: /projects/your-address", value: p?.slug }, { name: "tagline", label: "One-line description", value: p?.tagline }, { name: "summary", label: "Summary", kind: "area", value: p?.summary },
    { name: "status", label: "Development status", kind: "select", options: ["COMPLETE", "WORKING", "EXPERIMENTAL", "ONGOING", "COURSEWORK"], value: p?.status ?? "WORKING" }, { name: "tier", label: "How prominent", hint: "FEATURED appears on the home page", kind: "select", options: ["FEATURED", "SELECTED", "COLLECTION"], value: p?.tier ?? "SELECTED" }, { name: "order", label: "Position", hint: "Lower numbers come first", kind: "number", value: p?.order ?? 100 },
    { name: "sourceUrl", label: "GitHub link", kind: "url", value: p?.sourceUrl }, { name: "liveUrl", label: "Live link", kind: "url", value: p?.liveUrl }, { name: "sourceNote", label: "Note about the source", hint: "Optional", value: p?.sourceNote }, { name: "published", label: "Show on the site", kind: "check", value: p?.published },
  ];
  const mark = <T extends { id: string; name: string }>(all: T[], on?: { id: string }[]) => all.map((x) => ({ id: x.id, name: x.name, on: !!on?.some((o) => o.id === x.id) }));
  return (
    <>
      <div className="head"><h1>{p?.title ?? "New project"}</h1>{p?.published ? <Link href={`/projects/${p.slug}`}>View on the site</Link> : null}</div>
      {(await searchParams).created ? <p className="saved" role="status">Project added. You can add images now.</p> : null}
      <ProjectForm key={p?.id ?? "new"} action={saveProject.bind(null, p?.id ?? null)} input={{ fields, categories: mark(categories, p?.categories), technologies: mark(technologies, p?.technologies), sections: sectionsSchema.catch([]).parse(p?.sections ?? []), facts: factsSchema.catch([]).parse(p?.facts ?? []) }} />
      {p ? <><section><h2>Images</h2><ul className="images">{p.images.map((i, n) => <li key={i.id}><Image src={i.path ?? `/media/${i.id}`} alt={i.alt} width={i.width} height={i.height} sizes="240px" /><p>{i.alt}</p><small>{i.path ?? `/media/${i.id}`}</small>{n ? <form action={makeCover.bind(null, i.id)}><button className="text-button">Use as cover</button></form> : <p className="dim">Cover</p>}<DeleteButton what="this image" action={deleteImage.bind(null, i.id)} /></li>)}</ul><UploadForm key={p.id} action={uploadImage.bind(null, p.id)} /></section><section><h2>Delete this project</h2><p className="dim">This also deletes its images. It cannot be undone.</p><DeleteButton what={p.title} action={deleteProject.bind(null, p.id)} /></section></> : null}
    </>
  );
}

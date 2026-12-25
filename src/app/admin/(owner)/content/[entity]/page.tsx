import { notFound } from "next/navigation";
import { DeleteButton, EntityForm, type Field } from "@/components/admin/forms";
import { entitySchemas, type EntityName } from "@/lib/schemas";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
import { deleteEntity, saveEntity } from "../../../actions";

const order: Field = { name: "order", label: "Position", hint: "Lower numbers come first", kind: "number", value: 100 }, published: Field = { name: "published", label: "Show on the site", kind: "check", value: true };
const config: Record<EntityName, { title: string; one: string; label: string; fields: Field[] }> = {
  categories: { title: "Categories", one: "category", label: "name", fields: [{ name: "name", label: "Name" }, { name: "slug", label: "Address", hint: "Lowercase letters, numbers and hyphens" }, { name: "intro", label: "Introduction" }, { name: "body", label: "Page text", kind: "area", hint: "Leave an empty line between paragraphs" }, { name: "hasPage", label: "Give it a page", kind: "check", value: true }, order] },
  technologies: { title: "Technologies", one: "technology", label: "name", fields: [{ name: "name", label: "Name" }, { name: "group", label: "Group" }, { name: "learning", label: "I am still learning this", kind: "check" }, order] },
  notebooks: { title: "Notebooks", one: "notebook", label: "title", fields: [{ name: "title", label: "Title" }, { name: "summary", label: "Summary", kind: "area" }, { name: "url", label: "Link", kind: "url" }, { name: "platform", label: "Hosted on", kind: "select", options: ["Kaggle", "GitHub"], value: "Kaggle" }, { name: "dataset", label: "Dataset", hint: "Optional" }, { name: "result", label: "Measured result", hint: "Optional. Use a number the notebook shows." }, order, published] },
  websites: { title: "Websites", one: "website", label: "title", fields: [{ name: "title", label: "Name" }, { name: "summary", label: "Summary", kind: "area" }, { name: "url", label: "Address", kind: "url" }, { name: "sourceUrl", label: "Source link", kind: "url", hint: "Optional" }, { name: "technologies", label: "Technologies", hint: "Separate with commas" }, { name: "image", label: "Image path", hint: "An image already on this site, for example /work/site.webp or /media/..." }, order, published] },
  research: { title: "Research", one: "section", label: "title", fields: [{ name: "title", label: "Heading" }, { name: "key", label: "Short name", hint: "Used in links to the section" }, { name: "body", label: "Text", kind: "area", hint: "Leave an empty line between paragraphs" }, { name: "state", label: "State", kind: "select", options: ["DONE", "ONGOING", "PLANNED"], value: "PLANNED" }, order, published] },
};
const rows = (e: EntityName): Promise<Record<string, unknown>[]> => ({ categories: () => db.category.findMany({ orderBy: { order: "asc" } }), technologies: () => db.technology.findMany({ orderBy: { order: "asc" } }), notebooks: () => db.notebook.findMany({ orderBy: { order: "asc" } }), websites: () => db.website.findMany({ orderBy: { order: "asc" } }), research: () => db.researchSection.findMany({ orderBy: { order: "asc" } }) })[e]();

export default async function Entity({ params }: { params: Promise<{ entity: string }> }) {
  await requireOwner();
  const { entity } = await params;
  if (!Object.hasOwn(entitySchemas, entity)) notFound();
  const name = entity as EntityName, c = config[name], list = await rows(name);
  return (
    <>
      <h1>{c.title}</h1>
      <details className="editor"><summary>Add a {c.one}</summary><EntityForm key={list.length} action={saveEntity.bind(null, name, null)} fields={c.fields} button={`Add ${c.one}`} /></details>
      {list.map((r) => { const id = String(r.id); return <details key={id} className="editor"><summary>{String(r[c.label])}{r.published === false ? " (draft)" : ""}</summary><EntityForm action={saveEntity.bind(null, name, id)} fields={c.fields.map((f) => ({ ...f, value: r[f.name] as Field["value"] }))} /><DeleteButton what={String(r[c.label])} action={deleteEntity.bind(null, name, id)} /></details>; })}
    </>
  );
}

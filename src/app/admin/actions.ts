"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { entitySchemas, type EntityName, type FormState, projectSchema, settingsSchema } from "@/lib/schemas";
import { auth, requireOwner } from "@/server/auth";
import { db } from "@/server/db";

const id = z.string().min(1).max(60);
const invalid = (error: z.ZodError): FormState => ({ ok: false, message: "Nothing was saved. Check the marked fields.", errors: z.flattenError(error).fieldErrors });
const failed = (e: unknown): FormState => {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, message: "Nothing was saved. Another entry already uses that name or address." };
  console.error("Admin save failed:", e instanceof Error ? e.name : "unknown error");
  return { ok: false, message: "Nothing was saved, because the database rejected the change." };
};
const refresh = () => revalidatePath("/", "layout");

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/admin/login");
}

export async function saveProject(projectId: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const parsed = projectSchema.safeParse({ ...Object.fromEntries(form), published: form.get("published"), categories: form.getAll("categories"), technologies: form.getAll("technologies") });
  if (!parsed.success) return invalid(parsed.error);
  const { categories, technologies, ...data } = parsed.data;
  const connect = (ids: string[]) => ids.map((x) => ({ id: x }));
  let created: string | null = null;
  try {
    if (projectId) await db.project.update({ where: { id: id.parse(projectId) }, data: { ...data, categories: { set: connect(categories) }, technologies: { set: connect(technologies) } } });
    else created = (await db.project.create({ data: { ...data, categories: { connect: connect(categories) }, technologies: { connect: connect(technologies) } } })).id;
  } catch (e) { return failed(e); }
  refresh();
  if (created) redirect(`/admin/projects/${created}?created=1`);
  return { ok: true, message: data.published ? "Saved. The site shows the new version." : "Saved as a draft. It is not on the site." };
}
export async function deleteProject(projectId: string) {
  await requireOwner();
  await db.project.delete({ where: { id: id.parse(projectId) } });
  refresh(); redirect("/admin/projects");
}

const MAX_UPLOAD = 4 * 1024 * 1024;
export async function uploadImage(projectId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const file = form.get("file"), alt = z.string().trim().min(3).max(200).safeParse(form.get("alt"));
  if (!alt.success) return { ok: false, message: "Describe the image in a few words, for people who cannot see it." };
  if (!(file instanceof File) || !file.size) return { ok: false, message: "Choose an image first." };
  if (file.size > MAX_UPLOAD) return { ok: false, message: "That image is over 4 MB. Choose a smaller one." };
  try {
    const source = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 });
    if (!["jpeg", "png", "webp", "avif", "heif"].includes((await source.metadata()).format ?? "")) return { ok: false, message: "Use a JPEG, PNG, WebP or AVIF image." };
    // Encoding again removes location data and anything hidden in the file.
    const { data, info } = await source.rotate().resize({ width: 1920, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    const order = await db.media.count({ where: { projectId: id.parse(projectId) } });
    await db.media.create({ data: { data: new Uint8Array(data), alt: alt.data, width: info.width, height: info.height, order, projectId } });
  } catch { return { ok: false, message: "That file could not be read as an image." }; }
  refresh();
  return { ok: true, message: "Image added." };
}
export async function deleteImage(imageId: string) { await requireOwner(); await db.media.delete({ where: { id: id.parse(imageId) } }); refresh(); }
export async function makeCover(imageId: string) {
  await requireOwner();
  const image = await db.media.findUniqueOrThrow({ where: { id: id.parse(imageId) } });
  const rest = await db.media.findMany({ where: { projectId: image.projectId, id: { not: image.id } }, orderBy: { order: "asc" }, select: { id: true } });
  await db.$transaction([image, ...rest].map((m, order) => db.media.update({ where: { id: m.id }, data: { order } })));
  refresh();
}

const entity = z.enum(Object.keys(entitySchemas) as [EntityName, ...EntityName[]]);
export async function saveEntity(name: string, rowId: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const key = entity.parse(name), raw = { ...Object.fromEntries(form), published: form.get("published"), hasPage: form.get("hasPage"), learning: form.get("learning") };
  const where = rowId ? { id: id.parse(rowId) } : null;
  try {
    switch (key) {
      case "categories": { const p = entitySchemas.categories.safeParse(raw); if (!p.success) return invalid(p.error); await (where ? db.category.update({ where, data: p.data }) : db.category.create({ data: p.data })); break; }
      case "technologies": { const p = entitySchemas.technologies.safeParse(raw); if (!p.success) return invalid(p.error); await (where ? db.technology.update({ where, data: p.data }) : db.technology.create({ data: p.data })); break; }
      case "notebooks": { const p = entitySchemas.notebooks.safeParse(raw); if (!p.success) return invalid(p.error); await (where ? db.notebook.update({ where, data: p.data }) : db.notebook.create({ data: p.data })); break; }
      case "websites": { const p = entitySchemas.websites.safeParse(raw); if (!p.success) return invalid(p.error); await (where ? db.website.update({ where, data: p.data }) : db.website.create({ data: p.data })); break; }
      case "research": { const p = entitySchemas.research.safeParse(raw); if (!p.success) return invalid(p.error); await (where ? db.researchSection.update({ where, data: p.data }) : db.researchSection.create({ data: p.data })); break; }
    }
  } catch (e) { return failed(e); }
  refresh();
  return { ok: true, message: rowId ? "Saved." : "Added." };
}
export async function deleteEntity(name: string, rowId: string) {
  await requireOwner();
  const where = { id: id.parse(rowId) };
  switch (entity.parse(name)) {
    case "categories": await db.category.delete({ where }); break;
    case "technologies": await db.technology.delete({ where }); break;
    case "notebooks": await db.notebook.delete({ where }); break;
    case "websites": await db.website.delete({ where }); break;
    case "research": await db.researchSection.delete({ where }); break;
  }
  refresh();
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const parsed = settingsSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  try { await db.$transaction(Object.entries(parsed.data).map(([key, value]) => db.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } }))); } catch (e) { return failed(e); }
  refresh();
  return { ok: true, message: "Saved. The site shows the new text." };
}

export async function markMessage(messageId: string, change: "read" | "unread" | "archive" | "restore") {
  await requireOwner();
  const now = new Date();
  await db.contactMessage.update({ where: { id: id.parse(messageId) }, data: { read: { readAt: now }, unread: { readAt: null }, archive: { archivedAt: now }, restore: { archivedAt: null } }[change] });
  revalidatePath("/admin", "layout");
}
export async function deleteMessage(messageId: string) { await requireOwner(); await db.contactMessage.delete({ where: { id: id.parse(messageId) } }); revalidatePath("/admin", "layout"); }

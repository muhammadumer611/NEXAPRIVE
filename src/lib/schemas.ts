import { z } from "zod";

/** Forms send line breaks as \r\n. The pages split paragraphs on \n. */
const text = (max: number, min = 1) => z.string().overwrite((s) => s.replace(/\r\n?/g, "\n")).trim().min(min, min ? "This is required" : undefined).max(max, `Use ${max} characters or fewer`);
const link = z.url({ protocol: /^https?$/, error: "Enter a full address that starts with https://" });
const optionalLink = z.union([z.literal("").transform(() => null), link]);
const order = z.coerce.number().int().min(0).max(9999).default(100);
const flag = z.preprocess((v) => v === "on" || v === true || v === "true", z.boolean());
const json = <T extends z.ZodType>(inner: T) => z.string().transform((s, ctx) => {
  try { return JSON.parse(s || "[]") as unknown; } catch { ctx.addIssue({ code: "custom", message: "This could not be read" }); return z.NEVER; }
}).pipe(inner);
const slug = z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens").max(80);

export const sectionsSchema = z.array(z.object({ title: text(80), body: text(4000) })).max(12);
export const factsSchema = z.array(z.object({ label: text(80), value: text(200), url: link })).max(16);

export const contactSchema = z.object({
  name: text(100), email: z.email("Enter a valid email address").max(200), subject: text(150), message: text(5000, 10).refine((m) => m.length >= 10, "Write at least 10 characters"),
});

export const projectSchema = z.object({
  title: text(120), slug, tagline: text(160), summary: text(2000),
  status: z.enum(["COMPLETE", "WORKING", "EXPERIMENTAL", "ONGOING", "COURSEWORK"]),
  tier: z.enum(["FEATURED", "SELECTED", "COLLECTION"]), order,
  sourceUrl: optionalLink, liveUrl: optionalLink, sourceNote: text(300, 0).transform((s) => s || null),
  sections: json(sectionsSchema), facts: json(factsSchema), published: flag,
  categories: z.array(z.string()).min(1, "Choose at least one category"), technologies: z.array(z.string()),
});

export const entitySchemas = {
  categories: z.object({ name: text(80), slug, intro: text(300), body: text(4000, 0), hasPage: flag, order }),
  technologies: z.object({ name: text(60), group: text(60), learning: flag, order }),
  notebooks: z.object({ title: text(160), summary: text(600), url: link, platform: z.enum(["Kaggle", "GitHub"]), dataset: text(160, 0).transform((s) => s || null), result: text(200, 0).transform((s) => s || null), order, published: flag }),
  websites: z.object({ title: text(120), summary: text(600), url: link, sourceUrl: optionalLink, technologies: text(300, 0), image: z.union([z.literal("").transform(() => null), z.string().regex(/^\/[\w\-/.]+$/, "Start with /, for example /work/site.webp")]), order, published: flag }),
  research: z.object({ key: slug, title: text(120), body: text(5000), state: z.enum(["DONE", "ONGOING", "PLANNED"]), order, published: flag }),
} as const;
export type EntityName = keyof typeof entitySchemas;

export const settingKeys = {
  heroIntro: "Home introduction", aboutBody: "About page text", lookingFor: "What I am looking for", kaggleUrl: "Kaggle profile address",
} as const;
export const settingsSchema = z.object({ heroIntro: text(500), aboutBody: text(6000), lookingFor: text(1000, 0), kaggleUrl: z.union([z.literal(""), link]) });

export type FormState = { ok: boolean; message: string; errors?: Record<string, string[] | undefined> };

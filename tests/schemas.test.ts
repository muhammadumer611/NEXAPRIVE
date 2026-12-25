import { describe, expect, it } from "vitest";
import { contactSchema, entitySchemas, projectSchema, settingsSchema } from "@/lib/schemas";

const project = { title: "A", slug: "a", tagline: "t", summary: "s", status: "WORKING", tier: "SELECTED", order: "1", sourceUrl: "", liveUrl: "", sourceNote: "", sections: "[]", facts: "[]", published: "on", categories: ["c"], technologies: [] };
const ok = (change: object) => projectSchema.safeParse({ ...project, ...change }).success;

describe("projects", () => {
  it("accepts a complete project and turns empty links into null", () => expect(projectSchema.parse(project)).toMatchObject({ sourceUrl: null, liveUrl: null, sourceNote: null, published: true, order: 1 }));
  it("rejects a fact without the link that proves it", () => {
    expect(ok({ facts: JSON.stringify([{ label: "Accuracy", value: "99%", url: "" }]) })).toBe(false);
    expect(ok({ facts: JSON.stringify([{ label: "Accuracy", value: "80.4%", url: "https://github.com/x" }]) })).toBe(true);
  });
  it("rejects script links, bad addresses, broken lists and projects without a category", () => {
    expect(ok({ sourceUrl: "javascript:alert(1)" })).toBe(false);
    expect(ok({ slug: "Not Valid" })).toBe(false);
    expect(ok({ sections: "{broken" })).toBe(false);
    expect(ok({ categories: [] })).toBe(false);
  });
  it("treats an unticked box as a draft", () => expect(projectSchema.parse({ ...project, published: null }).published).toBe(false));
});

describe("contact", () => {
  const m = { name: "A", email: "a@example.com", subject: "Hi", message: "A long enough message" };
  it("accepts a valid message", () => expect(contactSchema.safeParse(m).success).toBe(true));
  it.each([{ email: "nope" }, { name: "  " }, { message: "short" }, { message: "x".repeat(5001) }])("rejects %o", (bad) => expect(contactSchema.safeParse({ ...m, ...bad }).success).toBe(false));
});

describe("other content", () => {
  it("keeps paragraphs when a form sends Windows line breaks", () => expect(settingsSchema.parse({ heroIntro: "a", aboutBody: "One\r\n\r\nTwo", lookingFor: "", kaggleUrl: "" }).aboutBody).toBe("One\n\nTwo"));
  it("only allows known notebook hosts", () => expect(entitySchemas.notebooks.safeParse({ title: "a", summary: "b", url: "https://x.com", platform: "Medal", dataset: "", result: "", order: 1 }).success).toBe(false));
  it("keeps website images on this site", () => expect(entitySchemas.websites.safeParse({ title: "a", summary: "b", url: "https://x.com", sourceUrl: "", technologies: "", image: "https://evil.example/x.png", order: 1 }).success).toBe(false));
  it("allows an empty Kaggle address", () => expect(settingsSchema.safeParse({ heroIntro: "a", aboutBody: "b", lookingFor: "", kaggleUrl: "" }).success).toBe(true));
});

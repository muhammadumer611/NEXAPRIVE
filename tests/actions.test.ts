import { expect, it, vi } from "vitest";

// Signed out: every admin action must stop before it reaches the database.
vi.mock("@/server/auth", () => ({ auth: { api: { signOut: vi.fn() } }, requireOwner: async () => { throw new Error("REDIRECT"); } }));
vi.mock("@/server/db", () => ({ db: new Proxy({}, { get: () => { throw new Error("DATABASE REACHED"); } }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

it("refuses every admin action without an owner", async () => {
  const actions = Object.entries(await import("@/app/admin/actions")).filter(([n]) => n !== "signOut");
  expect(actions.length).toBeGreaterThan(9);
  for (const [name, run] of actions) await expect((run as (...a: unknown[]) => Promise<unknown>)("id", "id", new FormData(), new FormData()), name).rejects.toThrow("REDIRECT");
});

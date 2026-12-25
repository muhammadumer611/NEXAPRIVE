import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

beforeAll(() => { process.env.DATABASE_URL = "postgres://test"; process.env.BETTER_AUTH_SECRET = "x".repeat(32); });
beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());
const repo = (name: string, more = {}) => ({ name, html_url: `https://github.com/u/${name}`, description: null, language: "Kotlin", pushed_at: "2026-01-01T00:00:00Z", size: 5, fork: false, private: false, ...more });
const answer = (repos: unknown) => vi.stubGlobal("fetch", async (u: string) => new Response(JSON.stringify(u.includes("/repos") ? repos : [])));
const load = async () => (await import("@/server/github")).getGitHub();

it("hides private, forked, empty and withheld repositories", async () => {
  answer([repo("open"), repo("secret", { private: true }), repo("fork", { fork: true }), repo("empty", { size: 0 }), repo("CRM-"), repo("ai-agency-backend"), repo("Ai-Agency-Website"), repo("FBM")]);
  const g = await load();
  expect(g.live).toBe(true); expect(g.repos.map((r) => r.name)).toEqual(["open"]);
});
it.each([["is down", async () => { throw new Error("offline"); }], ["limits requests", async () => new Response("{}", { status: 403 })], ["changes its answer", async () => new Response('[{"odd":1}]')]])("uses the saved copy when GitHub %s", async (_, f) => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", f);
  const g = await load();
  expect(g.live).toBe(false); expect(g.repos.length).toBeGreaterThan(5);
  expect(g.repos.some((r) => ["CRM-", "ai-agency-backend", "Ai-Agency-Website", "FBM"].includes(r.name))).toBe(false);
});
it("asks GitHub once for many pages, also after a failure", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const f = vi.fn(async () => new Response("{}", { status: 403 })); vi.stubGlobal("fetch", f);
  const { getGitHub } = await import("@/server/github");
  await Promise.all([getGitHub(), getGitHub()]); await getGitHub();
  expect(f).toHaveBeenCalledTimes(2); // One for repositories, one for events.
});

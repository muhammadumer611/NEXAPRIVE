import "server-only";
import { z } from "zod";
import snapshot from "@/content/github-snapshot.json";
import { env } from "@/lib/env";
import { site } from "@/lib/site";

const repo = z.object({
  name: z.string(), html_url: z.url(), description: z.string().nullable(), language: z.string().nullable(),
  pushed_at: z.string(), size: z.number(), fork: z.boolean(), private: z.boolean().optional(),
});
const event = z.object({ type: z.string().nullable(), created_at: z.string(), repo: z.object({ name: z.string() }) });

/**
 * Repositories the site must not link to. The first three have private data or a secret key
 * in their files or history. Remove a name once its history is clean.
 */
const hidden = new Set(["CRM-", "ai-agency-backend", "Ai-Agency-Website", "Birthday_website-", "FBM", "Portfolio", site.githubUser]);

async function get<T>(path: string, schema: z.ZodType<T>) {
  const res = await fetch(`https://api.github.com/users/${site.githubUser}/${path}`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-site", ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}) },
    next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return schema.parse(await res.json());
}

const tidy = (repos: z.infer<typeof repo>[]) => repos
  .filter((r) => !r.private && !r.fork && r.size > 0 && !hidden.has(r.name))
  .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
  .map((r) => ({ name: r.name, url: r.html_url, description: r.description, language: r.language, pushedAt: r.pushed_at }));

async function load() {
  const [repos, events] = await Promise.allSettled([get("repos?per_page=100&type=owner", z.array(repo)), get("events/public?per_page=60", z.array(event))]);
  const live = repos.status === "fulfilled";
  if (!live) console.error("GitHub repositories unavailable, using the saved copy:", String(repos.reason));
  const list = tidy(live ? repos.value : z.array(repo).parse(snapshot.repos));
  const pushes = events.status === "fulfilled" ? events.value.filter((e) => e.type === "PushEvent" && !hidden.has(e.repo.name.split("/")[1] ?? "")) : [];
  return {
    repos: list, live, snapshotDate: snapshot.date,
    languages: Object.entries(Object.groupBy(list.filter((r) => r.language), (r) => r.language!)).map(([name, r]) => ({ name, count: r!.length })).sort((a, b) => b.count - a.count),
    pushes: pushes.slice(0, 5).map((e) => ({ repo: e.repo.name.split("/")[1]!, at: e.created_at })),
  };
}

/**
 * One request serves every page for an hour. After a failure the last good answer stays,
 * and GitHub is left alone for ten minutes, so a rate limit is not made worse.
 */
let memo: { value: ReturnType<typeof load>; until: number } | null = null;
let lastGood: Awaited<ReturnType<typeof load>> | null = null;
export async function getGitHub() {
  if (!memo || memo.until < Date.now()) {
    const entry = { value: load(), until: Date.now() + 60 * 60_000 };
    memo = entry;
    entry.value = entry.value.then((g) => {
      if (g.live) return (lastGood = g);
      entry.until = Date.now() + 10 * 60_000;
      return lastGood ?? g;
    });
  }
  return memo.value;
}

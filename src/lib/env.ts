import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().startsWith("postgres"),
  BETTER_AUTH_SECRET: z.string().min(32, "Use at least 32 characters"),
  SITE_URL: z.url().default("http://localhost:3000"),
  GITHUB_TOKEN: z.string().optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) throw new Error(`Environment variables are missing or invalid. See .env.example.\n${z.prettifyError(parsed.error)}`);
export const env = { ...parsed.data, SITE_URL: parsed.data.SITE_URL.replace(/\/$/, "") };

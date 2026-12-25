import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { env } from "@/lib/env";
import { db } from "./db";

/** Counts attempts per visitor in PostgreSQL. Addresses are hashed, never stored. */
export async function allow(action: string, limit: number, windowMs: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const key = createHash("sha256").update(`${env.BETTER_AUTH_SECRET}:${action}:${ip}`).digest("hex");
  // Both times come from here, so the database time zone cannot shift the window.
  const now = new Date(), resetAt = new Date(now.getTime() + windowMs);
  const [row] = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "FormAttempt" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "FormAttempt"."resetAt" < ${now} THEN 1 ELSE "FormAttempt"."count" + 1 END,
      "resetAt" = CASE WHEN "FormAttempt"."resetAt" < ${now} THEN ${resetAt} ELSE "FormAttempt"."resetAt" END
    RETURNING "count"`;
  return (row?.count ?? limit + 1) <= limit;
}

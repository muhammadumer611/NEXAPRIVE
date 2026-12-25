import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import { createAuth } from "./auth-options";
import { db } from "./db";

export const auth = createAuth(db, env.BETTER_AUTH_SECRET, env.SITE_URL);

export const getOwner = async () => (await auth.api.getSession({ headers: await headers() }))?.user ?? null;

/** Every admin page, action and route calls this itself. Nothing relies on a layout or proxy. */
export async function requireOwner() {
  const user = await getOwner();
  if (!user) redirect("/admin/login");
  return user;
}

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import type { PrismaClient } from "@/generated/prisma/client";

/** Shared by the site and by scripts/create-owner.ts. */
export const createAuth = (db: PrismaClient, secret: string, baseURL: string) => betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  secret, baseURL, trustedOrigins: [baseURL],
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  rateLimit: { enabled: true, storage: "database", window: 60, max: 60, customRules: { "/sign-in/email": { window: 300, max: 5 } } },
  advanced: { ipAddress: { ipAddressHeaders: ["x-forwarded-for"] } },
  telemetry: { enabled: false },
  plugins: [nextCookies()],
});

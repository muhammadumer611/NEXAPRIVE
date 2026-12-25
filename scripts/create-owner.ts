// Creates the single owner account, or resets its password. Run: npm run owner
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { createAuth } from "../src/server/auth-options";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const auth = createAuth(db, process.env.BETTER_AUTH_SECRET!, process.env.SITE_URL ?? "http://localhost:3000");
const rl = createInterface({ input: process.stdin, output: process.stdout });
const email = (process.env.OWNER_EMAIL ?? await rl.question("Owner email: ")).trim().toLowerCase();
const typed = process.env.OWNER_PASSWORD ?? await rl.question("Password, 12 characters or more (leave empty to generate one): ");
rl.close();
const password = typed || randomBytes(15).toString("base64url");
if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 12) { console.error("Enter a valid email and a password of 12 characters or more."); process.exit(1); }

const other = await db.user.findFirst({ where: { email: { not: email } } });
if (other) { console.error("An owner with a different email already exists. This site has one owner."); process.exit(1); }
const ctx = await auth.$context;
const hash = await ctx.password.hash(password);
const existing = await db.user.findUnique({ where: { email } });
if (existing) {
  await ctx.internalAdapter.updatePassword(existing.id, hash);
  await db.session.deleteMany({ where: { userId: existing.id } });
} else {
  const user = await ctx.internalAdapter.createUser({ email, name: "Muhammad Umar", emailVerified: true }, { method: "email-password" });
  await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: "credential", accountId: user.id, password: hash });
}
console.log(existing ? "Password changed. All sessions were signed out." : "Owner account created.");
if (!typed) console.log(`Generated password (shown once): ${password}`);
await db.$disconnect();

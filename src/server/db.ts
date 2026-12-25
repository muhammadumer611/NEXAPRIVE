import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "@/lib/env";

const store = globalThis as unknown as { prisma?: PrismaClient };
export const db = store.prisma ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL, max: 5 }) });
if (process.env.NODE_ENV !== "production") store.prisma = db;

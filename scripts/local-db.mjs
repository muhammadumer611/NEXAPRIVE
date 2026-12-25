// Runs a real PostgreSQL server for local development. Data is kept in .data/pg.
import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";
import "dotenv/config";

const url = new URL(process.env.DATABASE_URL ?? "");
if (!["localhost", "127.0.0.1"].includes(url.hostname)) throw new Error("DATABASE_URL is not local, so there is nothing to start.");
const pg = new EmbeddedPostgres({
  databaseDir: "./.data/pg", user: decodeURIComponent(url.username), password: decodeURIComponent(url.password),
  port: Number(url.port), persistent: true, initdbFlags: ["--encoding=UTF8", "--locale=C"], onLog: () => {}, onError: () => {},
});
if (!fs.existsSync("./.data/pg/PG_VERSION")) await pg.initialise();
await pg.start();
await pg.createDatabase(url.pathname.slice(1)).catch(() => {});
console.log(`PostgreSQL is running on port ${url.port}. Press Ctrl+C to stop.`);
const stop = async () => { await pg.stop(); process.exit(0); };
process.on("SIGINT", stop); process.on("SIGTERM", stop);

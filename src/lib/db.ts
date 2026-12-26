import "server-only";
import { mkdirSync } from "node:fs";
import { createClient, type Client, type InValue } from "@libsql/client";

/**
 * SQLite through libSQL. Development uses a local file; production needs DATABASE_URL
 * (for example a Turso database, plus DATABASE_AUTH_TOKEN).
 */
const isDev = process.env.NODE_ENV === "development";

export const databaseReady = () => Boolean(process.env.DATABASE_URL) || isDev;

const schema = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, company TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE, phone TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS challenges (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL, step TEXT NOT NULL, user_id TEXT,
    name TEXT, company TEXT, email TEXT NOT NULL, phone TEXT,
    code_hash TEXT, test_code TEXT, attempts INTEGER NOT NULL DEFAULT 0,
    sent_at INTEGER NOT NULL DEFAULT 0, code_expires_at INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), service TEXT NOT NULL,
    title TEXT NOT NULL, details TEXT NOT NULL, status TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS requests_by_user ON requests(user_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL)`,
];

let ready: Promise<Client> | undefined;

async function connect() {
  if (!databaseReady()) throw new Error("DATABASE_URL is not set");
  if (!process.env.DATABASE_URL) mkdirSync(".data", { recursive: true });
  const client = createClient({
    url: process.env.DATABASE_URL ?? "file:.data/dev.db",
    authToken: process.env.DATABASE_AUTH_TOKEN,
  });
  await client.batch(schema, "write");
  return client;
}

export async function query<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  ready ??= connect().catch((e) => {
    ready = undefined; // let the next request try again
    throw e;
  });
  const { rows } = await (await ready).execute({ sql, args });
  return rows as unknown as T[];
}

/** Counts one use of `key` and says whether it is still within `max` per window. */
export async function withinLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const [row] = await query<{ count: number }>(
    `INSERT INTO limits (key, count, reset_at) VALUES (?1, 1, ?2)
     ON CONFLICT(key) DO UPDATE SET
       count = CASE WHEN reset_at <= ?3 THEN 1 ELSE count + 1 END,
       reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END
     RETURNING count`,
    [key, now + windowMs, now],
  );
  return row.count <= max;
}

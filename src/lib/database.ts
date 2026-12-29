import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";
import { banners } from "./banners";
import { categories, products } from "./menu-products";

export const cafe = "vohu";
const url = process.env.DATABASE_URL;
const pg = url ? postgres(url, { max: 3, prepare: false, idle_timeout: 15, connect_timeout: 10 }) : null;
let local: DatabaseSync;
let ready: Promise<void> | undefined;

type Value = string | number | Buffer;
type Row = Record<string, unknown>;

// Only static SQL text is passed to the driver. All interpolations are parameters.
async function query(parts: TemplateStringsArray, ...values: Value[]): Promise<Row[]> {
  if (pg) {
    const text = parts.reduce((sql, part, index) => sql + "$" + index + part);
    return pg.unsafe(text, values);
  }
  return local.prepare(parts.join("?")).all(...values);
}

async function initialize() {
  const schema = `
    CREATE TABLE IF NOT EXISTS menus (cafe TEXT PRIMARY KEY, revision INTEGER, content TEXT);
    CREATE TABLE IF NOT EXISTS photos (cafe TEXT, id TEXT, body BYTEA, PRIMARY KEY(cafe,id));
    CREATE TABLE IF NOT EXISTS sessions (cafe TEXT, token TEXT, expires BIGINT, PRIMARY KEY(cafe,token));
    CREATE TABLE IF NOT EXISTS attempts (cafe TEXT PRIMARY KEY, since BIGINT, failures INTEGER);
    CREATE TABLE IF NOT EXISTS menu_views (cafe TEXT, day TEXT, views INTEGER NOT NULL, PRIMARY KEY(cafe,day));
  `;
  if (pg) {
    await pg.begin(async tx => {
      await tx`SELECT pg_advisory_xact_lock(79415602)`;
      await tx.unsafe(schema).simple();
    });
  } else {
    if (process.env.VERCEL === "1") throw new Error("DATABASE_URL is required on Vercel");
    const dir = process.env.VOHU_DATA_DIR || join(process.cwd(), ".vohu");
    mkdirSync(dir, { recursive: true });
    local = new DatabaseSync(join(dir, "menu.sqlite"));
    local.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;" + schema);
  }
  await query`INSERT INTO menus VALUES (${cafe},1,${JSON.stringify({ categories, products, banners })})
    ON CONFLICT(cafe) DO NOTHING`;
}

export async function sql(parts: TemplateStringsArray, ...values: Value[]) {
  ready ??= initialize().catch(error => { ready = undefined; throw error; });
  await ready;
  return query(parts, ...values);
}

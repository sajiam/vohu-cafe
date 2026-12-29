import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { banners } from "./banners";
import { categories, products } from "./menu-products";
import { defaultProfile, validCatalog, type Catalog } from "./catalog";

// Resolve the tenant on the server only. Phase one serves a single cafe.
export const cafe = "vohu";
// Vercel functions only have instance-local writable storage by default.
export const temporaryStore = process.env.VERCEL === "1" && !process.env.VOHU_DATA_DIR;
let connection: DatabaseSync | undefined;
export function database() {
  if (connection) return connection;
  const dir = process.env.VOHU_DATA_DIR || join(temporaryStore ? tmpdir() : process.cwd(), ".vohu");
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(join(dir, "menu.sqlite"));
  db.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS menus (cafe TEXT PRIMARY KEY, revision INTEGER, content TEXT);
    CREATE TABLE IF NOT EXISTS photos (cafe TEXT, id TEXT, body BLOB, PRIMARY KEY(cafe,id));
    CREATE TABLE IF NOT EXISTS sessions (cafe TEXT, token TEXT, expires INTEGER, PRIMARY KEY(cafe,token));
    CREATE TABLE IF NOT EXISTS attempts (cafe TEXT PRIMARY KEY, since INTEGER, failures INTEGER);
    CREATE TABLE IF NOT EXISTS menu_views (cafe TEXT, day TEXT, views INTEGER NOT NULL, PRIMARY KEY(cafe, day));
  `);
  db.prepare("INSERT OR IGNORE INTO menus VALUES (?,1,?)")
    .run(cafe, JSON.stringify({ categories, products, banners }));
  connection = db;
  return db;
}

const tehranDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran" });

export function recordView() {
  database().prepare(`INSERT INTO menu_views VALUES (?, ?, 1)
    ON CONFLICT(cafe, day) DO UPDATE SET views=views+1`).run(cafe, tehranDay.format());
}

export function weeklyViews() {
  const today = Date.parse(tehranDay.format());
  const read = database().prepare("SELECT views FROM menu_views WHERE cafe=? AND day=?");
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today - (6 - index) * 86400000);
    const day = date.toISOString().slice(0, 10);
    return { day, views: Number(read.get(cafe, day)?.views ?? 0) };
  });
}

export function readCatalog(): Catalog {
  const row = database().prepare("SELECT * FROM menus WHERE cafe=?").get(cafe)!;
  return { profile: defaultProfile, ...JSON.parse(String(row.content)), revision: row.revision };
}

const originals = new Set([...products, ...banners].map(p => p.image));
export function publish(data: Catalog) {
  const db = database();
  const lookup = db.prepare("SELECT 1 FROM photos WHERE cafe=? AND id=?");
  const prefix = "/api/photos?id=";
  if (!validCatalog(data, path => originals.has(path) ||
    (path.startsWith(prefix) && !!lookup.get(cafe, path.slice(prefix.length))))) return 400;
  const { categories, products, banners, profile, revision } = data;
  const result = db.prepare("UPDATE menus SET content=?,revision=revision+1 WHERE cafe=? AND revision=?")
    .run(JSON.stringify({ categories, products, banners, profile }), cafe, revision);
  return result.changes ? 200 : 409;
}

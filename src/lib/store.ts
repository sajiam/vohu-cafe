import { cafe, sql } from "./database";
import { banners } from "./banners";
import { products } from "./menu-products";
import { defaultProfile, validCatalog, type Catalog } from "./catalog";

const tehranDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran" });

export async function recordView() {
  await sql`INSERT INTO menu_views VALUES (${cafe}, ${tehranDay.format()}, 1)
    ON CONFLICT(cafe, day) DO UPDATE SET views=menu_views.views+1`;
}

export async function weeklyViews() {
  const today = Date.parse(tehranDay.format());
  const days = Array.from({ length: 7 }, (_, index) =>
    new Date(today - (6 - index) * 86400000).toISOString().slice(0, 10));
  const rows = await sql`SELECT day,views FROM menu_views WHERE cafe=${cafe} AND day BETWEEN ${days[0]} AND ${days[6]}`;
  return days.map(day => ({ day, views: Number(rows.find(row => row.day === day)?.views ?? 0) }));
}

export async function readCatalog(): Promise<Catalog> {
  const [row] = await sql`SELECT * FROM menus WHERE cafe=${cafe}`;
  return { profile: defaultProfile, ...JSON.parse(String(row.content)), revision: row.revision };
}

const originals = new Set([...products, ...banners].map(p => p.image));
export async function publish(data: Catalog) {
  const images = new Set<string>();
  if (!validCatalog(data, path => {
    if (originals.has(path)) return true;
    if (!/^\/api\/photos\?id=[a-f0-9-]{36}$/.test(path)) return false;
    images.add(path.split("=")[1]);
    return true;
  })) return 400;
  if (images.size) {
    const rows = await sql`SELECT id FROM photos WHERE cafe=${cafe}`;
    for (const row of rows) images.delete(String(row.id));
    if (images.size) return 400;
  }
  const { categories, products, banners, profile, revision } = data;
  const content = JSON.stringify({ categories, products, banners, profile });
  const rows = await sql`UPDATE menus SET content=${content},revision=revision+1
    WHERE cafe=${cafe} AND revision=${revision} RETURNING revision`;
  return rows.length ? 200 : 409;
}

export async function readPublicCatalog() {
  const catalog = await readCatalog();
  const now = Date.now();
  catalog.products = catalog.products.filter(item => !item.hidden);
  catalog.banners = catalog.banners.filter(b => b.visible !== false &&
    (!b.schedule || (b.schedule.start <= now && now < b.schedule.end)));
  return catalog;
}

import type { Product } from "./menu-products";

export type Banner = { id: string; name: string; image: string;
  visible?: boolean; destination?: string; schedule?: { start: number; end: number };
};
export const defaultProfile = {
 name: "کافه وُهو", slogan: "لحظات بهتر، با قهوه خوب", address: "رشت، بلوار گیلان، خیابان ۱۷۶", phone: "0911 132 9900", instagram: "vohu.cafe", hours: "",
};
export type Profile = typeof defaultProfile & {
  schedule?: { start: string; end: string; open: boolean }[];
  position?: { x: number; y: number };
};
export type Catalog = {
  revision: number;
  profile: Profile;
  categories: string[];
  products: Product[];
  banners: Banner[];
};

function label(value: unknown, limit = 80) {
  return typeof value === "string" && value.trim() === value && value.length > 0 && value.length <= limit;
}

export function validCatalog(data: Catalog, hasImage: (path: string) => boolean) {
  if (!data || !Number.isSafeInteger(data.revision)) return false;
  const p = data.profile;
  if (!p || !label(p.name, 40) ||
      !Object.keys(defaultProfile).every(key => {
        const value = p[key as keyof Profile];
        return typeof value === "string" && value.length <= 160;
      }) || !/^[a-zA-Z0-9._]{0,30}$/.test(p.instagram) ||
      !/^[+0-9 ()-]{0,24}$/.test(p.phone)) return false;
  if (p.schedule !== undefined && (!Array.isArray(p.schedule) || p.schedule.length !== 7 ||
      !p.schedule.every(day => day && typeof day.open === "boolean" &&
        [day.start, day.end].every(t => typeof t === "string" && /^(?:[01]\d|2[0-3]):[03]0$/.test(t))))) return false;
  if (p.position !== undefined && (!p.position || !Number.isFinite(p.position.x) || !Number.isFinite(p.position.y))) return false;
  const { categories, products, banners } = data;
  if (!Array.isArray(categories) || !Array.isArray(products) || !Array.isArray(banners)) return false;
  if (!categories.length || categories.length > 60 || products.length > 500 || banners.length > 10) return false;
  if (!categories.every(c => label(c, 40)) || new Set(categories).size !== categories.length) return false;
  const ids = new Set<string>();
  for (const p of products) {
    if (!p || !label(p.id) || !/^[a-z0-9-]+$/.test(p.id) || p.id in Object.prototype ||
        ids.has(p.id) || !categories.includes(p.category) || !label(p.name) ||
        !Number.isSafeInteger(p.price) || p.price < 0 || p.price > 999999999 ||
        (p.hidden !== undefined && typeof p.hidden !== "boolean") || typeof p.available !== "boolean" || typeof p.description !== "string" ||
        p.description.length > 1200 || (p.ingredients !== undefined && !label(p.ingredients, 500)) ||
        !label(p.image, 150) || !hasImage(p.image)) return false;
    ids.add(p.id);
  }
  return banners.every(b => b && label(b.id) && /^[a-z0-9-]+$/.test(b.id) &&
    (b.destination === undefined ? ids.has(b.id) : b.destination === "" || ids.has(b.destination)) &&
    (b.visible === undefined || typeof b.visible === "boolean") &&
    (b.schedule === undefined || (b.schedule && Number.isSafeInteger(b.schedule.start) &&
      Number.isSafeInteger(b.schedule.end) && b.schedule.end > b.schedule.start)) &&
    label(b.name) && label(b.image, 150) && hasImage(b.image))
    && new Set(banners.map(b => b.id)).size === banners.length;
}

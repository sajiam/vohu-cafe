import { preload } from "react-dom";
import MenuPage from "@/components/menu/menu-page";
import { readCatalog } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Page() {
  const catalog = await readCatalog();
  const now = Date.now();
  catalog.products = catalog.products.filter(item => !item.hidden);
  catalog.banners = catalog.banners.filter(b => b.visible !== false &&
    (!b.schedule || (b.schedule.start <= now && now < b.schedule.end)));
  if (catalog.banners.length) preload(catalog.banners[0].image, { as: "image", fetchPriority: "low" });
  return <MenuPage key={catalog.revision} catalog={catalog} />;
}

import { preload } from "react-dom";
import MenuPage from "@/components/menu/menu-page";
import { readPublicCatalog } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Page() {
  const catalog = await readPublicCatalog();
  if (catalog.banners.length) preload(catalog.banners[0].image, { as: "image", fetchPriority: "low" });
  return <MenuPage key={catalog.revision} catalog={catalog} />;
}

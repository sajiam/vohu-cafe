import { preload } from "react-dom";
import MenuPage from "@/components/menu/menu-page";
import { readCatalog } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function Page() {
  const catalog = readCatalog();
  if (catalog.banners.length) preload(catalog.banners[0].image, { as: "image", fetchPriority: "low" });
  return <MenuPage key={catalog.revision} catalog={catalog} />;
}

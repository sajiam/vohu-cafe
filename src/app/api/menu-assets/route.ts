import { readdir } from "node:fs/promises";
import { banners } from "@/lib/banners";
import { products } from "../../../lib/menu-products";

export const dynamic = "force-static";

export async function GET() {
  const fonts = await readdir("public/fonts");
  const icons = await readdir("public/figma");
  return Response.json({
    core: [
      ...fonts
        .filter((file) => file.endsWith(".woff2") && file !== "Rubik.woff2")
        .map((file) => "/fonts/" + file),
      ...icons.filter((file) => file.endsWith(".svg")).map((file) => "/figma/" + file),
    ],
    photos: [
      ...products.map((product) => product.image),
      "/figma/about-background.png",
      ...banners.map((banner) => banner.image),
    ],
  });
}

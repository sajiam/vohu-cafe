import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "منوی کافه وُهو",
    short_name: "کافه وُهو",
    description: "منوی فارسی و آنلاین کافه وُهو",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#FE7450",
    dir: "rtl",
    lang: "fa",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}

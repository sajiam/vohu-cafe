import type { NextConfig } from "next";

const version = crypto.randomUUID();

const nextConfig: NextConfig = {
  allowedDevOrigins: process.env.CODEX_PREVIEW_HOST ? [process.env.CODEX_PREVIEW_HOST] : [],
  reactStrictMode: true,
  outputFileTracingIncludes: { "/api/menu-assets": ["public/fonts/*.woff2", "public/figma/*.svg"] },
  env: { NEXT_PUBLIC_MENU_VERSION: version },
  async headers() {
    return [{
      source: "/sw.js",
      headers: [{ key: "Cache-Control", value: "no-cache, must-revalidate" }],
    }];
  },
};

export default nextConfig;

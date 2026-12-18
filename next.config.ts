import type { NextConfig } from "next";

const version = crypto.randomUUID();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_MENU_VERSION: version },
  async headers() {
    return [{
      source: "/sw.js",
      headers: [{ key: "Cache-Control", value: "no-cache, must-revalidate" }],
    }];
  },
};

export default nextConfig;

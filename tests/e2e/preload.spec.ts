import { expect, test } from "@playwright/test";
import { banners } from "../../src/lib/banners";

test("the first menu image is discoverable before hydration, only on menu routes", async ({
  request,
}) => {
  for (const path of ["/", "/menu", "/about"]) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const head = (await response.text()).split("</head>")[0];
    const hints = head.match(/<link[^>]*rel="preload"[^>]*>/g) ?? [];
    const banner = hints.filter((link) => link.includes(banners[0].image));
    expect(banner).toHaveLength(path === "/about" ? 0 : 1);
    if (path !== "/about") expect(banner[0]).toContain('as="image"');
    for (const other of banners.slice(1)) expect(hints.join("")).not.toContain(other.image);
  }
});

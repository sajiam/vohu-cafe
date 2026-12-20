import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test(`sheets and guides use a 75% black backdrop in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/menu");
    const backdrop = page.locator(".overlay-backdrop");
    const guide = page.locator(".product-info-backdrop");
    const color = "rgba(0, 0, 0, 0.75)";

    await page.locator(".menu-search").click();
    await expect(backdrop).toHaveCSS("background-color", color);
    await page.locator(".search-close").click();
    await expect(backdrop).toHaveCount(0);

    await page.getByLabel("جزئیات آمریکانو", { exact: true }).click();
    await expect(backdrop).toHaveCSS("background-color", color);
    await page.getByRole("button", { name: "راهنمای صفحه محصول" }).click();
    await expect(guide).toHaveCSS("background-color", color);
    await page.getByLabel("بستن راهنما", { exact: true }).click();
    await page.getByLabel("بستن", { exact: true }).click();
    await expect(backdrop).toHaveCount(0);

    await page.locator(".menu-favorites").click();
    await expect(backdrop).toHaveCSS("background-color", color);
    await page.getByRole("button", { name: "راهنمای انتخاب‌های من" }).click();
    await expect(guide).toHaveCSS("background-color", color);
  });
}

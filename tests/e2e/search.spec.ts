import { expect, test } from "@playwright/test";

test.describe("offline search", () => {
  test.use({ serviceWorkers: "allow" });
  test("search categories and names offline and preserve Persian cards", async ({ page, context }) => {
    await page.goto("/menu");
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator(".menu-search").click();
    const field = page.getByRole("textbox");
    const results = page.locator(".search-results .menu-card-title");
    await field.fill("القهوة");
    await expect(results).toHaveCount(8);
    await field.fill("coffee لاته");
    await expect(results).toHaveText(["لاته", "آیس لاته"]);
    await field.fill("سلطة سيزر");
    await expect(results).toHaveText(["سالاد سزار"]);
    await results.click();
    await expect(page.locator(".product-sheet-title")).toContainText("سالاد سزار");
  });
});

test("history keeps the latest spelling after reload and can be cleared", async ({ page }) => {
  await page.goto("/menu");
  for (const query of ["کیک", "كِيك"]) {
    await page.locator(".menu-search").click();
    await page.getByRole("textbox").fill(query);
    await page.locator(".search-close").click();
    await expect(page.locator(".search-sheet")).toHaveCount(0);
  }
  await page.reload();
  await page.locator(".menu-search").click();
  await expect(page.locator(".search-recent-list button")).toHaveText(["كِيك"]);
  await page.getByRole("button", { name: "پاک کردن", exact: true }).click();
  await expect(page.locator(".search-recent-list")).toHaveCount(0);
});

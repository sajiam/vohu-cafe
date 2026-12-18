import { expect, test, type Page } from "@playwright/test";

async function capture(page: Page, name: string) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((img) => img.complete && img.naturalWidth > 0)
        .map((img) => img.decode()),
    );
  });
  await expect(page).toHaveScreenshot(name + ".png", { animations: "disabled", caret: "hide" });
}

test("@visual startup, skeleton and network error", async ({ page }) => {
  await page.route("**/api/connection?*", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator(".startup-loading-screen")).toBeVisible();
  await capture(page, "splash");
  await expect(page.locator(".menu-skeleton")).toBeVisible();
  await capture(page, "skeleton");
  await expect(page.locator(".connection-error-screen")).toBeVisible();
  await capture(page, "network-error");
});

test("@visual about", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator(".about-screen")).toBeVisible();
  await capture(page, "about");
});

test.describe("menu states", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("vohu-favorites-guide-seen", "1"));
    await page.clock.install({ time: new Date("2026-01-01T10:00:00Z") });
    await page.goto("/menu");
    await expect(page.locator(".menu-top")).toBeVisible();
    await page.clock.pauseAt(new Date("2026-01-01T10:00:02Z"));
    await page.waitForFunction(
      () =>
        [
          ...document.querySelectorAll<HTMLImageElement>(
            ".menu-product-photo img, .banner-slide.is-current img",
          ),
        ].every((img) => img.naturalWidth > 0),
      undefined,
      { polling: 100 },
    );
  });

  test("@visual stepper and saved items", async ({ page }) => {
    await page.getByLabel("افزودن آمریکانو", { exact: true }).click();
    await capture(page, "stepper");
    await page.locator(".menu-favorites").click();
    await capture(page, "favorites");
  });

  test("@visual empty favorites", async ({ page }) => {
    await page.locator(".menu-favorites").click();
    await capture(page, "empty-favorites");
  });

  test("@visual product details", async ({ page }) => {
    await page.getByLabel("جزئیات آمریکانو", { exact: true }).click();
    await capture(page, "details");
  });

  test("@visual search and results", async ({ page }) => {
    await page.locator(".menu-search").click();
    await capture(page, "search");
    await page.getByRole("textbox").fill("آمریکانو");
    await capture(page, "results");
  });
});

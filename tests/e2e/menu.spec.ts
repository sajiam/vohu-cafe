import { expect, test, type Page } from "@playwright/test";
import { products } from "../../src/lib/menu-products";

async function menu(page: Page) {
  await page.goto("/menu");
  await expect(page.locator(".menu-top")).toBeVisible();
}

test("all products are shown by default and after clearing a category", async ({ page }) => {
  await menu(page);
  const all = page.getByRole("button", { name: "همه", exact: true });
  const cards = page.locator(".menu-products .menu-card");
  await expect(all).toHaveAttribute("aria-current", "page");
  await expect(cards).toHaveCount(products.length);
  await page.getByRole("button", { name: "قهوه", exact: true }).click();
  await expect(cards).toHaveCount(products.filter(p => p.category === "قهوه").length);
  await all.click();
  await expect(cards).toHaveCount(products.length);
});

test("first visit has no saved items", async ({ page }) => {
  await menu(page);
  await page.locator(".menu-favorites").click();
  await expect(page.getByText("هنوز محصولی رو ذخیره نکردی!")).toBeVisible();
});

test("quantities and total survive reload and removing the last item", async ({ page }) => {
  await menu(page);
  await page.getByLabel("افزودن آمریکانو", { exact: true }).click();
  await page.getByLabel("زیاد کردن آمریکانو", { exact: true }).click();
  await page.reload();
  await page.locator(".menu-favorites").click();
  const price = products.find(p => p.id === "americano")!.price;
  await expect(page.locator(".favorites-summary .favorites-rolling-number")).toHaveText(["۲", (price * 2).toLocaleString("fa-IR")]);
  await page.getByLabel("بستن راهنما", { exact: true }).click();
  await page.getByLabel("بستن", { exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const minus = page.getByLabel("کم کردن آمریکانو", { exact: true });
  await minus.click();
  await minus.click();
  await page.reload();
  await page.locator(".menu-favorites").click();
  await expect(page.getByText("هنوز محصولی رو ذخیره نکردی!")).toBeVisible();
});

test("the card shows the unit price in thousands only while the stepper is open", async ({ page }) => {
  await menu(page);
  const product = products.find(p => p.id === "americano")!;
  const card = page.locator(".menu-card").filter({ has: page.getByText(product.name, { exact: true }) });
  const price = card.locator(".menu-card-price strong");
  const full = product.price.toLocaleString("fa-IR");
  const compact = (product.price / 1000).toLocaleString("fa-IR");
  const plus = card.locator(".menu-stepper-plus");
  const minus = card.locator(".menu-stepper-minus");
  await expect(price).toHaveText(full);
  await plus.click();
  await expect(price).toHaveText(compact);
  await plus.click();
  await expect(card.locator(".menu-stepper-count")).toHaveText("۲");
  await expect(price).toHaveText(compact);
  await minus.click();
  await minus.click();
  await expect(minus).toBeDisabled();
  await expect(price).toHaveText(full);
});

test("category selection, search results and no matches", async ({ page }) => {
  await menu(page);
  await page.getByRole("button", { name: "کیک و دسر", exact: true }).click();
  await expect(page.getByText("براونی", { exact: false }).first()).toBeVisible();
  await page.locator(".menu-search").click();
  const search = page.getByRole("textbox");
  await search.fill("آمریکانو");
  await expect(page.locator(".search-results .menu-card-title").first()).toContainText("آمریکانو");
  await search.fill("zzzzzzz");
  await expect(page.locator(".search-no-matches")).toBeVisible();
});

test("banner moves behind the full sticky header and back", async ({ page }) => {
  await menu(page);
  const header = page.locator(".menu-top");
  const banner = page.locator(".banner-carousel");
  await expect(banner).toHaveCSS("z-index", "31");
  await page.mouse.move(190, 450);
  await page.mouse.wheel(0, 68);
  await expect.poll(async () => (await banner.boundingBox())!.y).toBeLessThan(116);
  await expect(header).toHaveCSS("top", "0px");
  await expect.poll(() => page.evaluate(() => !!document.elementFromPoint(200, 80)?.closest(".menu-top"))).toBe(true);
  await page.mouse.wheel(0, -200);
  await expect(banner).toHaveCSS("z-index", "31");
});

test("connection failure shows skeleton, error, then retry recovers", async ({ page }) => {
  await page.route("**/api/connection?*", route => route.abort());
  await page.goto("/");
  await expect(page.locator(".startup-loading-screen")).toBeVisible();
  await expect(page.locator(".menu-skeleton")).toBeVisible();
  const retry = page.getByRole("button", { name: "تلاش دوباره" });
  await expect(retry).toBeVisible();
  await page.unroute("**/api/connection?*");
  await retry.click();
  await expect(page.locator(".menu-top")).toBeVisible();
});

test.describe("cached menu", () => {
  test.use({ serviceWorkers: "allow" });
  test("opens offline after installation", async ({ page, context }) => {
    await menu(page);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator(".menu-top")).toBeVisible();
    await expect(page.getByLabel("افزودن آمریکانو", { exact: true })).toBeEnabled();
    await expect.poll(() => page.locator(".menu-product-photo img").first().evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  });
});

for (const width of [390, 320]) {
  test(`@visual menu at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await menu(page);
    await page.locator(".banner-carousel").hover();
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`menu-${width}.png`, { animations: "disabled" });
  });
}

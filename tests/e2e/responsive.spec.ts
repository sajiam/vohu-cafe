import { expect, test } from "@playwright/test";

test("menu, sheets and About including its background stay centered at max 480", async ({ page }) => {
  async function checkWidths(selector: string) {
    for (const width of [320, 390, 480, 481, 768, 1024]) {
      await page.setViewportSize({ width, height: 844 });
      const cap = Math.min(width, 480);
      const element = page.locator(selector);
      await expect(element).toHaveCSS("width", cap + "px");
      expect((await element.boundingBox())?.x).toBeCloseTo((width - cap) / 2, 0);
    }
  }

  await page.goto("/about");
  await checkWidths(".about-screen");
  await checkWidths(".about-background");
  await checkWidths(".about-shade");
  await page.locator(".about-settings").click();
  await checkWidths(".settings-sheet");
  const indicator = page.locator(".settings-options").first();
  expect(await indicator.evaluate(el => getComputedStyle(el, "::before").transitionDuration)).toBe("0s");
  await page.goto("/menu");
  await checkWidths(".menu-screen");
  await page.locator(".menu-search").click();
  await checkWidths(".search-sheet");
  await page.keyboard.press("Escape");
  await page.locator(".menu-card-title").first().click();
  await checkWidths(".product-sheet-body");
  await page.keyboard.press("Escape");
  await page.locator(".menu-bottom .menu-favorites").click();
  await checkWidths(".favorites-sheet");
});

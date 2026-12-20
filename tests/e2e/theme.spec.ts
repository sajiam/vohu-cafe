import { expect, test } from "@playwright/test";

test("the product photo blends into the details sheet in both themes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/menu");
  await page.getByRole("button", { name: "جزئیات فراپه کارامل", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "جزئیات محصول" });
  const photo = sheet.locator(".product-sheet-photo");
  await expect(sheet).toHaveCSS("background-color", "rgb(17, 18, 20)");
  await expect(photo).toHaveCSS("background-color", "rgb(17, 18, 20)");
  await expect(photo).toHaveCSS("width", "342px");
  await expect(photo).toHaveCSS("height", "256px");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(photo).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("menu follows the system until a theme is chosen", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/menu");
  const root = page.locator("html");
  const toggle = page.locator(".theme-toggle");
  const card = page.locator(".menu-card").first();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAccessibleName("فعال کردن حالت روشن");
  await expect(card).toHaveCSS("background-color", "rgb(32, 33, 37)");
  await expect(card).toHaveCSS("height", "209px");
  await expect(card).toHaveCSS("width", "175px");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(toggle).toHaveAccessibleName("فعال کردن حالت تیره");
  await card.locator(".menu-stepper-plus").click();
  await toggle.press("Enter");
  await expect(card.locator(".menu-stepper-count")).toHaveText("۱");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#111214");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(card.locator(".menu-product-photo")).toHaveCSS("background-color", "rgb(36, 37, 41)");
  await toggle.click();
  await expect(card).toHaveCSS("background-color", "rgb(250, 250, 250)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-theme", "light");
});

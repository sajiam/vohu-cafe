import { expect, test } from "@playwright/test";

test("settings open from below, respond to theme and persist menu preferences", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/about");
  const gear = page.locator(".about-settings");
  const panel = page.locator(".settings-sheet");
  await gear.click();
  await expect(panel).toHaveCSS("animation-name", "sheet-move-in");
  await expect(panel).toHaveCSS("height", "488px");
  await expect(panel.locator(".settings-row")).toHaveCount(5);
  await expect(panel.locator(".settings-row").first()).toHaveCSS("height", "74px");
  await expect(panel.locator(".settings-options").first()).toHaveCSS("width", "78px");
  await panel.getByLabel("تاریک").click();
  await expect(panel).toHaveCSS("background-color", "rgb(17, 18, 20)");
  await panel.getByLabel("انگلیسی").click();
  await panel.getByLabel("List").click();
  await panel.getByRole("switch").click();
  await panel.getByLabel("Close settings").click();
  await expect(panel).toHaveCount(0);
  await page.reload();
  await gear.click();
  await expect(panel.getByLabel("Dark")).toHaveAttribute("aria-pressed", "true");
  await expect(panel.getByRole("switch")).not.toBeChecked();
  await page.mouse.click(180, 100);
  await expect(panel).toHaveCount(0);
  await page.locator('a[href="/menu"]').click();
  await expect(page.locator(".menu-card-title").first()).toHaveText("Americano");
  await expect(page.locator(".menu-card").first()).toHaveCSS("width", "358px");
});

test("settings dismiss on downward drag and Escape", async ({ page }) => {
  await page.goto("/about");
  const gear = page.locator(".about-settings");
  const panel = page.locator(".settings-sheet");
  await gear.click();
  await panel.locator("header").hover();
  await page.mouse.down();
  await page.mouse.move(195, 660, { steps: 10 });
  await page.mouse.up();
  await expect(panel).toHaveCount(0);
  await gear.click();
  await panel.press("Escape");
  await expect(panel).toHaveCount(0);
});

test("uses a browser install prompt once and otherwise shows instructions", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/about");
  await page.locator(".about-settings").click({ position: { x: 40, y: 22 } });
  const install = page.getByRole("button", { name: "نصب نسخه وب‌اپ" });
  await page.evaluate(() => {
    const event = Object.assign(new Event("beforeinstallprompt"), {
      prompt: async () => { document.body.dataset.prompted = "true"; },
    });
    window.dispatchEvent(event);
  });
  await install.click();
  await expect(page.locator("body")).toHaveAttribute("data-prompted", "true");
  await install.click();
  await expect(page.getByRole("status").filter({ hasText: "Add to Home Screen" })).toBeInViewport();
  expect(await page.locator(".settings-sheet").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test("language mirrors the entire app and keeps the full list price", async ({ page }) => {
  await page.goto("/about");
  await page.locator(".about-settings").click();
  await page.getByLabel("فهرستی").click();
  await page.getByLabel("انگلیسی").click();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Settings");
  await page.getByLabel("Close settings").click();
  await expect(page.locator(".about-brand h1")).toHaveText("Vohu Café");
  await page.getByRole("link", { name: "Menu" }).click();
  await expect(page).toHaveTitle("Vohu Café Menu");
  const card = page.locator(".menu-card").first();
  const price = card.locator(".menu-card-price strong");
  await expect(price).toHaveText("240,000");
  await card.getByRole("button", { name: "Add Americano" }).click();
  await expect(price).toHaveText("240,000");
  await expect(card.locator(".menu-stepper-count")).toHaveText("1");
  await expect(card.locator(".menu-product-photo")).toHaveCSS("height", "117px");
  await card.getByText("Americano", { exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Product details");
  await page.getByLabel("Close", { exact: true }).click();
  await page.getByLabel("Search menu").click();
  await page.getByPlaceholder("Search for coffee...").fill("latte");
  await expect(page.locator(".search-results .menu-card-title").first()).toHaveText("Latte");
  await page.getByLabel("Close search").click();
  await page.getByRole("link", { name: "About Vohu" }).click();
  await page.locator(".about-settings").click();
  await page.getByRole("button", { name: /Language/ }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("dialog")).toHaveAccessibleName("تنظیمات");
});

test.describe("touch settings", () => {
  test.use({ hasTouch: true });
  test("both halves and the center toggle in either direction", async ({ page }) => {
    await page.goto("/about");
    await page.locator(".about-settings").tap();
    await expect(page.locator(".settings-options, .settings-switch")).toHaveCount(4);
    for (const control of await page.locator(".settings-options, .settings-switch").all()) {
      const attr = await control.getAttribute("role") === "switch" ? "aria-checked" : "aria-pressed";
      const initial = await control.getAttribute(attr);
      for (const x of [6, 39, 70]) {
        for (const expected of [String(initial !== "true"), initial!]) {
          await control.tap({ position: { x, y: 19 } });
          await expect(control).toHaveAttribute(attr, expected);
        }
      }
    }
  });
});

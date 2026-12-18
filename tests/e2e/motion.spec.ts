import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference", hasTouch: true });

test("banner, category swipe and navigation with motion enabled", async ({ page }) => {
  await page.goto("/menu");
  const track = page.locator(".banner-row-track");
  await expect(track).toHaveCSS("transition-duration", "0.6s");
  await expect(page.locator(".menu-stepper").first()).toHaveCSS("transition-duration", "0.55s");
  const target = page.locator(".banner-carousel-dots button").first();
  await target.click();
  await expect(target).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".banner-carousel")).not.toHaveClass(/is-floating/);
  // Chrome's mouse drag on a photo starts a native image drag. Exercise a finger swipe.
  const touch = await page.context().newCDPSession(page);
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 90, y: 300 }] });
  for (const x of [115, 150, 200, 260]) {
    await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: 300 }] });
  }
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await touch.detach();
  await expect(page.locator(".menu-category.is-active")).toHaveText("کیک و دسر");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.locator('.menu-navigation a[href="/about"]').click();
  await expect(page.locator(".about-screen")).toBeVisible();
  await expect(page.locator(".menu-screen")).toHaveCount(0);
  await page.locator('.about-navigation a[href="/menu"]').click();
  await expect(page.locator(".menu-screen")).toBeVisible();
  await expect(page.locator(".about-screen")).toHaveCount(0);
});

test("product sheet opens, closes and restores focus", async ({ page }) => {
  await page.goto("/menu");
  const trigger = page.getByLabel("جزئیات آمریکانو", { exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "جزئیات محصول" });
  await expect(dialog).toHaveCSS("animation-duration", "0.36s");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("banner advances automatically without opening a product", async ({ page }) => {
  await page.goto("/menu");
  const current = page.locator(".banner-slide.is-current");
  await expect(current).toHaveClass(/banner-slide-1/);
  await expect(current).toHaveClass(/banner-slide-2/);
  await expect(page.locator(".banner-carousel")).not.toHaveClass(/is-floating/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

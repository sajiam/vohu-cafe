import { expect, test } from "@playwright/test";

test("dashboard preview filters and edits locally without admin requests", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", r => {
    if (r.url().includes("/api/admin")) requests.push(r.url());
  });
  await page.goto("/admin/preview");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(page.locator(".dash-visits strong")).toHaveText("۱۲۸");
  await page.locator(".dash-date").first().click();
  await expect(page.locator(".dash-visits strong")).toHaveText("۹۹");
  await button("قهوه").click();
  await expect(button("ویرایش کروسان شکلاتی")).toHaveCount(0);
  await button("ویرایش فراپه کارامل").click();
  const modal = page.getByRole("dialog");
  await expect(modal).toBeVisible();
  await expect.poll(() => modal.locator("img").evaluateAll(images =>
    images.every(img => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await modal.getByLabel("نام آیتم").fill("فراپه تست");
  await modal.getByLabel("وضعیت موجودی آیتم").uncheck();
  await button("ذخیره تغییرات").click();
  await expect(button("ویرایش فراپه تست")).toContainText("ناموجود");
  await button("مدیریت دسته‌بندی‌ها").click();
  await button("ویرایش قهوه").click();
  await modal.getByLabel("نام دسته").fill("قهوه گرم");
  await button("ذخیره تغییرات").click();
  await button("داشبورد").click();
  await button("قهوه گرم").click();
  await expect(button("ویرایش فراپه تست")).toBeVisible();
  await page.reload();
  await expect(button("ویرایش فراپه کارامل")).toBeVisible();
  expect(requests).toEqual([]);
});

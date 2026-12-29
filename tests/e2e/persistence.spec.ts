import { expect, test } from "@playwright/test";

test("admin edits survive reload and stale writes cannot replace the menu", async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("رمز ورود").fill("098765");
  await page.locator("form button").click();
  await page.locator(".dash nav button").nth(1).click();
  const api = page.request;
  const before = await (await api.get("/api/admin")).json();
  const name = "تست " + Date.now();
  await page.locator(".item-add").click();
  await page.locator(".quick-actions").getByText("افزودن دسته‌بندی").click();
  await page.getByPlaceholder("مثلاً صبحانه").fill(name);
  const saved = page.waitForResponse(r => r.url().endsWith("/api/admin") && r.request().method() === "POST");
  await page.locator(".quick-category .dash-submit").click();
  expect((await saved).status()).toBe(200);
  await page.reload();
  await page.locator(".dash nav button").nth(1).click();
  await page.locator(".dash-tabs button").nth(1).click();
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
  const headers = { "x-vohu-admin": "1" };
  const publish = (catalog: typeof before) => api.post("/api/admin", { headers, data: { action: "publish", catalog } });
  expect((await publish(before)).status()).toBe(409);
  expect((await publish({ ...before, revision: before.revision + 1 })).status()).toBe(200);
  const views = async () => (await (await api.get("/api/admin?views")).json()).at(-1).views;
  const count = await views();
  await page.goto("/");
  await expect.poll(views).toBeGreaterThan(count);
});

test("uploaded WebP photos can be read after login", async ({ request }) => {
  const headers = { "x-vohu-admin": "1" };
  const login = await request.post("/api/admin", { headers, data: { action: "login", password: "098765" } });
  expect(login.status()).toBe(200);
  const { readFile } = await import("node:fs/promises");
  const photo = await request.post("/api/admin", {
    headers: { ...headers, "Content-Type": "image/webp" },
    data: await readFile("public/figma/americano.webp"),
  });
  expect(photo.status()).toBe(200);
  const image = await request.get((await photo.json()).image);
  expect(image.headers()["content-type"]).toBe("image/webp");
  expect((await image.body()).toString("ascii", 8, 12)).toBe("WEBP");
});

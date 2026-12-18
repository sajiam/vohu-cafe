import { afterEach, expect, test, vi } from "vitest";
import { products } from "../../src/lib/menu-products";
import { loadFavorites, saveFavorites } from "../../src/lib/favorites";
import { startConnectionCheck } from "../../src/lib/check-connection";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("products have unique IDs and positive prices", () => {
  expect(new Set(products.map(p => p.id)).size).toBe(products.length);
  for (const product of products) expect(product.price).toBeGreaterThan(0);
});

test("all prices are exact multiples of 1,000 tomans", () => {
  for (const product of products) {
    expect(product.price % 1000, product.id).toBe(0);
  }
});

function storage(raw: string | null, sample = false) {
  const values = new Map<string, string>();
  if (raw !== null) values.set("vohu-favorites", raw);
  if (sample) values.set("vohu-unavailable-sample-added-v2", "1");
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  });
  return values;
}

test("only remove the marked demo quantity once", () => {
  const data = storage('{"mocha":2,"americano":3}', true);
  expect(loadFavorites()).toEqual({ americano: 3 });
  expect(data.has("vohu-unavailable-sample-added-v2")).toBe(false);
  saveFavorites({ mocha: 2 });
  expect(loadFavorites()).toEqual({ mocha: 2 });
});

test("restore old IDs and reject unknown or invalid entries", () => {
  storage('["frappe-3","missing"]');
  expect(loadFavorites()).toEqual({ "frappe-0": 1 });
  storage('{"americano":-1,"mocha":1.5,"missing":4}');
  expect(loadFavorites()).toEqual({});
  storage("broken");
  expect(loadFavorites()).toEqual({});
});

test("keep changes in memory while storage is full and recover", () => {
  storage(null);
  localStorage.setItem = () => { throw new Error("quota"); };
  saveFavorites({ americano: 2 });
  expect(loadFavorites()).toEqual({ americano: 2 });
  const data = storage(null);
  saveFavorites({});
  expect(data.get("vohu-favorites")).toBe("{}");
});

test("keep splash for 800 ms on a fast connection", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", async () => new Response(null, { headers: { "X-Vohu-Connection": "ok" } }));
  const update = vi.fn();
  const cancel = startConnectionCheck(update, false);
  await vi.advanceTimersByTimeAsync(799);
  expect(update).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(update).toHaveBeenCalledWith("ready");
  cancel();
});

test("abort each slow attempt after three seconds", async () => {
  vi.useFakeTimers();
  const fetcher = vi.fn(() => new Promise(() => {}));
  vi.stubGlobal("fetch", fetcher);
  const update = vi.fn();
  startConnectionCheck(update, false);
  await vi.advanceTimersByTimeAsync(2999);
  expect(update).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(update).toHaveBeenCalledWith("skeleton");
  expect(fetcher).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(2999);
  expect(update).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(update).toHaveBeenLastCalledWith("error");
});

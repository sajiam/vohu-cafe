import { products } from "./menu-products";

const key = "vohu-favorites";
const sampleKey = "vohu-unavailable-sample-added-v2";

type Quantities = Record<string, number>;

// Keep unsaved changes across client-side navigation if storage is blocked or full.
let pending: Quantities | null = null;

export function saveFavorites(values: Quantities) {
  try {
    localStorage.setItem(key, JSON.stringify(values));
    pending = null;
  } catch {
    pending = values;
    return;
  }
  try {
    localStorage.removeItem(sampleKey);
  } catch {
    // Cleanup can be retried on the next visit.
  }
}

export function loadFavorites(items = products): Quantities {
  const productIds = new Set(items.map(product => product.id));
  if (pending) return pending;
  let stored: unknown;
  try {
    stored = JSON.parse(localStorage.getItem(key) ?? "{}");
  } catch {
    return {};
  }
  if (!stored || typeof stored !== "object") return {};
  const legacy = Array.isArray(stored);
  const entries = Array.isArray(stored)
    ? stored.filter(id => typeof id === "string").map(id => [id, 1] as const)
    : Object.entries(stored);
  const values: Quantities = {};
  for (const [rawId, rawCount] of entries) {
    const id = /^frappe-[1-5]$/.test(rawId) ? "frappe-0" : rawId;
    if (!productIds.has(id)) continue;
    if (typeof rawCount !== "number" && typeof rawCount !== "string") continue;
    const count = Number(rawCount);
    if (Number.isSafeInteger(count) && count > 0) values[id] = count;
  }

  try {
    if (localStorage.getItem(sampleKey) === "1") {
      // Match the old demo quantity only on devices with its marker.
      if (!legacy && values.mocha === 2) {
        delete values.mocha;
        saveFavorites(values);
      } else {
        localStorage.removeItem(sampleKey);
      }
    }
  } catch {
    // Keep the readable favorites even if the marker is inaccessible.
  }
  return values;
}

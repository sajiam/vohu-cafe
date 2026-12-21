import { formatNumber } from "./format-number";

export function formatPrice(tomans: number, en = false) {
  return formatNumber(tomans, en);
}
// Only an expanded menu card shows thousands. Totals always use full tomans.
export function formatCardPrice(tomans: number, quantity: number, en = false) {
  return formatPrice(quantity > 0 ? tomans / 1000 : tomans, en);
}

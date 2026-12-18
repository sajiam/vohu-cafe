import { formatNumber } from "./format-number";

export function formatPrice(tomans: number) {
  return formatNumber(tomans);
}
// Only an expanded menu card shows thousands. Totals always use full tomans.
export function formatCardPrice(tomans: number, quantity: number) {
  return formatPrice(quantity > 0 ? tomans / 1000 : tomans);
}

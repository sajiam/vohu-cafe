const persian = new Intl.NumberFormat("fa-IR");
const english = new Intl.NumberFormat("en-US");

export function formatNumber(value: number, en = false) {
  return (en ? english : persian).format(value);
}

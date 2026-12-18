import { expect, test } from "vitest";
import { products } from "../../src/lib/menu-products";
import { recentSearches, searchProducts } from "../../src/lib/search";

const ids = (q: string) => searchProducts(q).map((product) => product.id);

test.each([
  ["قهوه", "COFFEE", "الْقَهْوَة"],
  ["کیک و دسر", "dessert", "حلويات"],
  ["نوشیدنی", "drinks", "مشروبات"],
  ["غذا", "food", "طعام"],
])("find every item in %s in all three languages", (category, english, arabic) => {
  const expected = products.filter((p) => p.category === category).map((p) => p.id);
  for (const q of [category, english, arabic]) expect(ids(q)).toEqual(expected);
});

test("each full Persian name ranks first", () => {
  for (const product of products) expect(ids(product.name)[0]).toBe(product.id);
});

test("ignore variations in letters, diacritics, spaces and word order", () => {
  for (const term of ["امريكانو", "آمِــریکانو", "AMERICANO", "أمريكانو"]) {
    expect(ids(term)).toEqual(["americano"]);
  }
  for (const term of ["سیب زمینی", "سيب‌زميني", "سیبزمینی", "بطاطس مقلية", "Fries French"]) {
    expect(ids(term)).toEqual(["french-fries"]);
  }
  expect(ids("کلاسیک چیز کیک")[0]).toBe("cheesecake");
  expect(ids("  كيك   شكلاتي  ")[0]).toBe("cake");
  expect(ids("قهوه pizza")).toEqual([]);
  expect(ids("ـ ِ ‌")).toEqual([]);
});

test("rank title matches first and allow mixed category and name queries", () => {
  for (const q of ["لاته", "لاتيه", "LATTE"])
    expect(ids(q)).toEqual(["latte", "iced-latte", "iced-matcha-latte"]);
  expect(ids("coffee لاته")).toEqual(["latte", "iced-latte"]);
  expect(ids("مشروبات matcha")).toEqual(["iced-matcha-latte"]);
  expect(ids("برغر بالجبن")).toEqual(["cheeseburger"]);
  expect(ids("كيك")[0]).toBe("cheesecake");
  expect(ids("كيك")[1]).toBe("cake");
});

test("keep five distinct recent spellings, newest first", () => {
  expect(
    recentSearches([
      " كيك ",
      "کیک",
      "Latte",
      "latte",
      "سیب زمینی",
      "سیب‌زمینی",
      null,
      "",
      "موکا",
      "آب",
      "غذا",
    ]),
  ).toEqual(["كيك", "Latte", "سیب زمینی", "موکا", "آب"]);
});

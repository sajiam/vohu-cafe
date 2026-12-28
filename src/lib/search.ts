import { products } from "./menu-products";

// The first alias is also the English menu label.
const names: Record<string, string[]> = {
  americano: ["americano", "أمريكانو"],
  latte: ["latte", "لاتيه"],
  "frappe-0": ["caramel frappe", "فرابيه كراميل", "فرابي كراميل"],
  espresso: ["espresso", "إسبريسو"],
  "espresso-macchiato": ["espresso macchiato", "إسبريسو ماكياتو"],
  mocha: ["mocha", "موكا"],
  cappuccino: ["cappuccino", "كابتشينو", "كابوتشينو"],
  "iced-latte": ["iced latte", "ice latte", "آيس لاتيه", "لاتيه بارد", "لاتيه مثلج"],
  cheesecake: ["classic cheesecake", "تشيز كيك كلاسيكي"],
  cake: ["chocolate cake", "كيك الشوكولاتة", "كيكة الشوكولاتة"],
  brownie: ["chocolate brownie", "براوني الشوكولاتة"],
  cookie: ["chocolate chip cookie", "كوكيز برقائق الشوكولاتة"],
  croissant: ["fresh croissant", "كرواسون طازج"],
  "blueberry-muffin": ["blueberry muffin", "مافن التوت الأزرق", "مافن بلوبيري"],
  "cinnamon-roll": ["cinnamon roll", "رول القرفة", "لفائف القرفة"],
  tiramisu: ["tiramisu", "تيراميسو"],
  "iced-tea": ["lemon iced tea", "ice tea", "شاي مثلج بالليمون", "آيس تي ليمون"],
  "orange-juice": ["orange juice", "عصير برتقال"],
  lemonade: ["lemonade", "ليموناضة", "عصير ليمون"],
  "hot-chocolate": ["hot chocolate", "شوكولاتة ساخنة", "هوت شوكليت"],
  "iced-matcha-latte": ["iced matcha latte", "ice matcha latte", "آيس ماتشا لاتيه", "ماتشا لاتيه مثلج"],
  "strawberry-smoothie": ["strawberry smoothie", "سموذي الفراولة", "سموثي فراولة"],
  "vanilla-milkshake": ["vanilla milkshake", "ميلك شيك فانيليا", "ميلك شيك فانيلا"],
  "chocolate-milkshake": ["chocolate milkshake", "ميلك شيك الشوكولاتة"],
  "grilled-sandwich": ["grilled sandwich", "ساندويتش مشوي", "ساندويش مشوي"],
  cheeseburger: ["cheeseburger", "تشيز برجر", "برغر بالجبن", "برجر بالجبن"],
  "club-sandwich": ["club sandwich", "كلوب ساندويتش", "كلوب ساندويش"],
  "garlic-bread": ["garlic bread", "خبز بالثوم"],
  wrap: ["chicken wrap", "راب دجاج", "لفافة دجاج"],
  "caesar-salad": ["caesar salad", "سلطة سيزر", "سلطة قيصر"],
  pizza: ["margherita pizza", "margarita pizza", "بيتزا مارغريتا", "بيتزا مارجريتا"],
  "french-fries": ["french fries", "بطاطس مقلية", "بطاطا مقلية"],
};

const categories: Record<string, string[]> = {
  قهوه: ["coffee", "coffees", "قهوة", "القهوة"],
  "کیک و دسر": [
    "cakes and desserts",
    "cake and dessert",
    "حلويات",
    "الحلويات",
    "كيك وحلويات",
    "الكيك والحلويات",
  ],
  نوشیدنی: ["drinks", "beverages", "مشروبات", "المشروبات", "مشروب"],
  غذا: [
    "food",
    "meals",
    "طعام",
    "الطعام",
    "أطعمة",
    "مأكولات",
    "وجبات",
    "أكل",
    "الأكل",
    "الأطعمة",
    "المأكولات",
    "الوجبات",
  ],
};

export function normalizeSearch(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[آأإٱ]/g, "ا")
    .replace(/[\u0640\u064b-\u065f\u0670\u200d-\u200f]/g, "")
    .replace(/[\s\u200c-]+/g, " ")
    .trim();
}

function compact(value: string) {
  return value.replaceAll(" ", "");
}

function buildIndex(items: typeof products) {
  const keys = (labels: string[]) => labels.map((label) => compact(normalizeSearch(label)));
  const groups = new Map(
    Object.entries(categories).map(([name, aliases]) => [name, keys([name, ...aliases])]),
  );
  return items.map((product) => ({
    product,
    titles: keys([product.name, ...(names[product.id] ?? [])]),
    groups: groups.get(product.category) ?? keys([product.category]),
  }));
}

const indexes = new WeakMap<typeof products, ReturnType<typeof buildIndex>>();

export function searchProducts(query: string, items = products) {
  const normalized = normalizeSearch(query);
  if (!normalized) return [];
  const phrase = compact(normalized);
  const words = normalized.split(" ");
  // Stable sorting preserves menu order within the same level of relevance.
  const index = indexes.get(items) ?? buildIndex(items);
  indexes.set(items, index);
  return index
    .map(({ product, titles, groups }) => {
      const inName = (word: string) => titles.some((title) => title.includes(word));
      const inGroup = (word: string) => groups.some((group) => group.includes(word));
      let rank = 0;
      if (titles.includes(phrase)) rank = 4;
      else if (inName(phrase)) rank = 3;
      else if (words.every(inName)) rank = 2;
      else if (inGroup(phrase) || words.every((word) => inName(word) || inGroup(word))) rank = 1;
      return { product, rank };
    })
    .filter((item) => item.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map((item) => item.product);
}

export function recentSearches(entries: unknown[]) {
  const unique = new Map<string, string>();
  for (const entry of entries) {
    if (typeof entry !== "string") continue;
    const key = compact(normalizeSearch(entry));
    if (key && !unique.has(key)) unique.set(key, entry.trim());
    if (unique.size === 5) break;
  }
  return [...unique.values()];
}

export function englishName(id: string, fallback = id) {
  if (!names[id]) return fallback;
  const name = names[id]?.[0] ?? id;
  return name.replace(/\b[a-z]/g, letter => letter.toUpperCase());
}

export function englishCategory(category: string) {
  const name = categories[category]?.[0] ?? category;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  ingredients?: string;
  available: boolean;
  hidden?: boolean;
};

// Estimates in tomans for one serving, pending the café's final prices.
type MenuItem = Omit<Product, "category" | "available"> & { available?: boolean };

const coffee: MenuItem[] = [
  {
    id: "americano",
    name: "آمریکانو",
    price: 240_000,
    image: "/figma/americano.webp",
    description: "اسپرسو با آب داغ که طعم قهوه را حفظ می‌کند و غلظت ملایم‌تری نسبت به اسپرسو دارد.",
  },
  {
    id: "latte",
    name: "لاته",
    price: 290_000,
    image: "/figma/latte.webp",
    description: "اسپرسو با شیر بخارداده و لایهٔ نازکی از فوم شیر. طعم شیر از تلخی قهوه کم می‌کند.",
  },
  {
    id: "frappe-0",
    name: "فراپه کارامل",
    price: 350_000,
    image: "/figma/frappe.webp",
    description: "فراپه کارامل، ترکیبی خنک و خامه‌ای از اسپرسو، شیر، یخ و سس کارامل با طعمی شیرین و دلچسب.",
    ingredients: "ترکیبات: اسپرسو، شیر، یخ، سس کارامل و خامه.",
  },
  {
    id: "espresso",
    name: "اسپرسو",
    price: 190_000,
    image: "/figma/espresso.webp",
    description: "قهوهٔ غلیظ در حجمی کم، با عطر پررنگ و لایه‌ای نازک از کرما روی آن.",
  },
  {
    id: "espresso-macchiato",
    name: "اسپرسو ماکیاتو",
    price: 220_000,
    image: "/figma/espresso-macchiato.webp",
    description: "اسپرسو با مقدار کمی فوم شیر که لبهٔ تلخی قهوه را ملایم‌تر می‌کند.",
  },
  {
    id: "mocha",
    name: "موکا",
    price: 330_000,
    image: "/figma/mocha.webp",
    description: "ترکیب اسپرسو، شیر بخارداده و شکلات، با طعم هم‌زمان قهوه و کاکائو.",
  },
  {
    id: "cappuccino",
    name: "کاپوچینو",
    price: 280_000,
    image: "/figma/cappuccino.webp",
    description: "اسپرسو و شیر بخارداده با لایه‌ای ضخیم از فوم شیر.",
  },
  {
    id: "iced-latte",
    name: "آیس لاته",
    price: 310_000,
    image: "/figma/iced-latte.webp",
    description: "اسپرسو و شیر سرد روی یخ، با طعمی ملایم و بافتی سبک.",
  },
];

const desserts: MenuItem[] = [
  {
    id: "cheesecake",
    name: "چیزکیک کلاسیک",
    price: 310_000,
    image: "/figma/cheesecake.webp",
    description: "یک برش چیزکیک با لایه‌ای نرم و خامه‌ای و پایهٔ ترد بیسکویتی. طعم ملایم پنیر با شیرینی سبک و عطر وانیل همراه است.",
  },
  {
    id: "cake",
    name: "کیک شکلاتی",
    price: 280_000,
    image: "/figma/cake.webp",
    description: "یک برش کیک شکلاتی با بافت مرطوب، لایه‌های کرم شکلات و روکش نرم کاکائویی.",
  },
  {
    id: "brownie",
    name: "براونی شکلاتی",
    price: 240_000,
    image: "/figma/brownie.webp",
    description: "براونی با رویهٔ نازک و ترک‌خورده، مغز فشرده و مرطوب و طعم پررنگ شکلات.",
  },
  {
    id: "cookie",
    name: "کوکی چیپس شکلات",
    price: 150_000,
    image: "/figma/cookie.webp",
    description: "کوکی کره‌ای با تکه‌های شکلات، لبه‌های برشته و مرکز نرم. گرم که سرو شود، تکه‌های شکلات نرم‌ترند.",
  },
  {
    id: "croissant",
    name: "کروسان تازه",
    price: 160_000,
    image: "/figma/croissant.webp",
    description: "کروسان سادهٔ کره‌ای با پوستهٔ طلایی و ترد و لایه‌های سبک در داخل.",
  },
  {
    id: "blueberry-muffin",
    name: "مافین بلوبری",
    price: 170_000,
    image: "/figma/blueberry-muffin.webp",
    description: "مافین تک‌نفره با بافت نرم و تکه‌های بلوبری که طعم شیرین کیک را کمی ترش می‌کنند.",
  },
  {
    id: "cinnamon-roll",
    name: "رول دارچینی",
    price: 190_000,
    image: "/figma/cinnamon-roll.webp",
    description: "شیرینی مارپیچی با خمیر نرم، لایه‌های شکر و دارچین و روکش شیرین.",
  },
  {
    id: "tiramisu",
    name: "تیرامیسو",
    price: 290_000,
    image: "/figma/tiramisu.webp",
    description: "دسر سرد ایتالیایی با لایه‌های بیسکویت آغشته به قهوه، کرم ماسکارپونه و پودر کاکائو.",
  },
];

const drinks: MenuItem[] = [
  {
    id: "iced-tea",
    name: "آیس تی لیمو",
    price: 220_000,
    image: "/figma/iced-tea.webp",
    description: "چای سیاه سرد با یخ و برش لیمو، با طعمی سبک و کمی ترش.",
  },
  {
    id: "orange-juice",
    name: "آب پرتقال",
    price: 250_000,
    image: "/figma/orange-juice.webp",
    description: "آب پرتقال با طعم طبیعی و کمی پالپ، به‌صورت سرد سرو می‌شود.",
  },
  {
    id: "lemonade",
    name: "لیموناد",
    price: 260_000,
    image: "/figma/lemonade.webp",
    description: "آب لیمو، آب گازدار و کمی شیرین‌کننده روی یخ، با طعم ترش و خنک.",
  },
  {
    id: "hot-chocolate",
    name: "هات چاکلت",
    price: 280_000,
    image: "/figma/hot-chocolate.webp",
    description: "نوشیدنی گرم شیر و شکلات با بافتی نرم و طعم پررنگ کاکائو.",
  },
  {
    id: "iced-matcha-latte",
    name: "آیس ماچا لاته",
    price: 380_000,
    image: "/figma/iced-matcha-latte.webp",
    description: "چای سبز ماچا با شیر سرد و یخ، با عطر گیاهی و تلخی ملایم.",
  },
  {
    id: "strawberry-smoothie",
    name: "اسموتی توت‌فرنگی",
    price: 340_000,
    image: "/figma/strawberry-smoothie.webp",
    description: "توت‌فرنگی مخلوط‌شده با یخ، با بافت غلیظ و طعم ترش و شیرین میوه.",
  },
  {
    id: "vanilla-milkshake",
    name: "شیک وانیل",
    price: 330_000,
    image: "/figma/vanilla-milkshake.webp",
    description: "شیر و بستنی وانیلی، مخلوط‌شده تا بافتی غلیظ و خامه‌ای پیدا کند.",
  },
  {
    id: "chocolate-milkshake",
    name: "شیک شکلات",
    price: 360_000,
    image: "/figma/chocolate-milkshake.webp",
    description: "شیر، بستنی شکلاتی و سس شکلات به‌صورت سرد و با بافتی غلیظ.",
  },
];

const meals: MenuItem[] = [
  {
    id: "grilled-sandwich",
    name: "ساندویچ گریل",
    price: 420_000,
    image: "/figma/grilled-sandwich.webp",
    description: "ساندویچ گرم مرغ گریل، پنیر و سبزیجات، بین دو برش نان برشته.",
  },
  {
    id: "cheeseburger",
    name: "چیزبرگر",
    price: 650_000,
    image: "/figma/cheeseburger.webp",
    description: "برگر گوشت با پنیر ورقه‌ای، کاهو، گوجه و خیارشور در نان گرد.",
  },
  {
    id: "club-sandwich",
    name: "کلاب ساندویچ",
    price: 470_000,
    image: "/figma/club-sandwich.webp",
    description: "ساندویچ چندلایه با نان تست، مرغ، کاهو، گوجه و سس مایونز.",
  },
  {
    id: "garlic-bread",
    name: "نان سیر",
    price: 290_000,
    image: "/figma/garlic-bread.webp",
    description: "برش‌های نان برشته با کرهٔ سیر و پنیر ذوب‌شده.",
  },
  {
    id: "wrap",
    name: "رپ مرغ",
    price: 440_000,
    image: "/figma/wrap.webp",
    description: "مرغ گریل و سبزیجات با سس ملایم، پیچیده‌شده در نان تورتیلا.",
  },
  {
    id: "caesar-salad",
    name: "سالاد سزار",
    price: 620_000,
    image: "/figma/caesar-salad.webp",
    description: "کاهو با مرغ گریل، نان برشته، پنیر پارمزان و سس سزار.",
  },
  {
    id: "pizza",
    name: "پیتزا مارگاریتا",
    price: 590_000,
    image: "/figma/pizza.webp",
    description: "پیتزای خمیر نازک با سس گوجه‌فرنگی، پنیر موزارلا و برگ ریحان.",
  },
  {
    id: "french-fries",
    name: "سیب‌زمینی سرخ‌کرده",
    price: 230_000,
    image: "/figma/french-fries.webp",
    description: "خلال‌های سیب‌زمینی طلایی با پوستهٔ ترد و مغز نرم.",
  },
];

const categoryItems = {
  "قهوه": coffee,
  "کیک و دسر": desserts,
  "نوشیدنی": drinks,
  "غذا": meals,
};

export const categories = Object.keys(categoryItems);
export const products: Product[] = Object.entries(categoryItems).flatMap(([category, items]) =>
  items.map(item => ({ ...item, category, available: item.available ?? true })),
);

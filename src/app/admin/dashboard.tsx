import { CategoryBrowser, CategoryForm } from "./category-browser";
import { CafeInfo, initialInfo } from "./cafe-info";
import { Settings, demoSettings } from "./settings";
import { QuickActions } from "./quick-actions";
import { BannerBrowser, BannerForm, initialBanners } from "./banner-browser";
import { ItemBrowser, ProductCard } from "./item-browser";
import { ChevronLeft, CircleCheck } from "lucide-react";
import { usePublish } from "./use-publish";
import { useMemo, useEffect, useRef, useState } from "react";
import { toggleTheme } from "@/components/shared/preferences";
import type { Catalog } from "@/lib/catalog";
import { EditItem, type Item, Icon } from "./item-form";
import "./dashboard.css";

const links = [
  ["dashboard", "داشبورد"],
  ["menu", "مدیریت منو"],
  ["cafe", "اطلاعات کافه"],
  ["settings", "تنظیمات"],
];
const fa = (value: number) => value.toLocaleString("fa-IR");
const weekdays = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];

type Day = { day: string; views: number };
function Visits({ sample }: { sample?: Day[] }) {
  const [days, setDays] = useState<Day[]>(sample ?? []);
  const [index, select] = useState(6);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (sample) return;
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/api/admin?views", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw Error();
        setDays(await response.json());
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [sample]);
  const max = Math.max(1, ...days.map(d => d.views));
  const dayName = (day: string) => weekdays[new Date(day).getUTCDay()];
  return (
    <div className="dash-visits">
      {failed ? <span role="alert">دریافت آمار ممکن نشد.</span> : <>
        <button className="dash-date" onClick={() => select((index + 6) % 7)}>
          بازدید {index === 6 || !days[index] ? "امروز" : dayName(days[index].day)}
          <ChevronLeft />
        </button>
        <strong aria-live="polite">{days[index] ? fa(days[index].views) : "—"}</strong>
        <div className="dash-bars" dir="ltr">
          {days.map(({ day, views }, i) => (
            <button key={day} aria-label={`${dayName(day)}، ${fa(views)} بازدید`}
              aria-pressed={i === index} onClick={() => select(i)}>
              <span style={{ height: Math.max(3, 41 * views / max) }} />
              {dayName(day)[0]}
            </button>
          ))}
        </div>
      </>}
    </div>
  );
}

type Props = {
  data: Catalog;
  initialSection?: number;
  initialTab?: number;
  sampleWeek?: Day[];
  logout?: () => void;
  busy?: boolean;
  error?: string;
};

export function Dashboard({ data, logout, busy, error, sampleWeek, initialSection = 0, initialTab = 0 }: Props) {
  const [products, setProducts] = useState<Item[]>(data.products);
  const [info, setInfo] = useState(() => initialInfo(data.profile));
  const [settings, setSettings] = useState(demoSettings);
  const [categories, setCategories] = useState(data.categories);
  const [section, setSection] = useState(initialSection);
  const [tab, setTab] = useState(initialTab);
  const [editing, edit] = useState<Item>();
  const [adding, setAdding] = useState<"banner" | "category">();
  const [banners, setBanners] = useState(() => initialBanners(data.banners, !!sampleWeek));
  const draft = useMemo(() => ({
    revision: data.revision, products, categories,
    profile: { ...info, instagram: info.instagram.replace(/^@/, "") },
    banners: banners.map(b => products.some(p => p.id === b.destination) ? b : { ...b, destination: "" }),
  }), [data.revision, products, categories, info, banners]);
  const publication = usePublish(draft, !!sampleWeek);
  const [notice, notify] = useState("");
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(""), 2200);
    return () => clearTimeout(timer);
  }, [notice]);
  const [category, filter] = useState("");
  const [stock, showStock] = useState(0);
  function navigate(next: number, panel = 0, selected = "") {
    setSection(next);
    setTab(panel);
    filter(selected);
    showStock(0);
    scroll.current?.scrollTo(0, 0);
  }
  const available = products.filter(p => p.available).length;
  const totals = [products.length, available, products.length - available];
  const items = products.filter(product =>
    (!category || product.category === category) &&
    (!stock || product.available === (stock === 1))
  );
  return (
    <div className="dash" data-menu={section === 1} data-cafe={section === 2} data-settings={section === 3}>
      <div className="dash-top">
        <h1 key={section}><Icon name={links[section][0]} />{links[section][1]}</h1>
        <a href="/menu" target="_blank" rel="noopener">{section >= 2 ? <>پیش‌نمایش<Icon name="eye" /></> : <>مشاهده منو<Icon name="preview" /></>}</a>
        <button className="theme-toggle" aria-label="تغییر حالت روشن و تیره" onClick={toggleTheme} />
      </div>
      <div className="dash-scroll" ref={scroll}>
        {section === 0 && <div className="dash-panel">
          <h2>وضعیت امروز</h2>
          <div className="dash-counts">
            {["کل آیتم‌ها", "موجود", "ناموجود"].map((label, i) => (
              <button key={label} aria-pressed={stock === i} onClick={() => showStock(i)}>
                <b>{fa(totals[i])}</b>{label}
              </button>
            ))}
          </div>
          <Visits sample={sampleWeek} />
        </div>}
        {section === 1 && <div className="dash-tabs" style={{ "--index": tab } as React.CSSProperties}>
          {["آیتم‌ها", "دسته‌بندی‌ها", "بنرها"].map((name, i) => (
            <button key={name} aria-pressed={tab === i} onClick={() => navigate(1, i)}>{name}</button>
          ))}
        </div>}
        {section === 1 && tab === 1 && <CategoryBrowser categories={categories} products={products}
          showItems={name => navigate(1, 0, name)}
          update={(next, message, rename) => {
            setCategories(next);
            if (rename) setProducts(products.map(p => p.category === rename.from ? { ...p, category: rename.to } : p));
            notify(message);
          }} />}
        {section === 1 && tab === 2 && <BannerBrowser banners={banners} products={products}
          add={() => setAdding("banner")} update={(next, message) => { setBanners(next); notify(message); }} />}
        {section === 1 && tab === 0 && <ItemBrowser category={category} filter={filter} products={products} categories={categories}
          edit={edit} reorder={next => { setProducts(next); notify("ترتیب آیتم‌ها ذخیره شد"); }} />}
        {section === 0 && <>
        <div className="dash-panel">
          <h2><button className="dash-date" aria-label="مدیریت دسته‌بندی‌ها" onClick={() => navigate(1, 1)}>
            دسته‌بندی‌ها<Icon name="edit" />
          </button></h2>
          <div className="dash-chips">
            {["", ...categories].map(name => (
              <button key={name} aria-pressed={name === category} onClick={() => filter(name)}>
                {name || "همه"}
              </button>
            ))}
          </div>
        </div>
        <div key={category} className="dash-products">
          {items.map(product => <ProductCard key={product.id} product={product} edit={edit} />)}
        </div>
        {!items.length && <p>آیتمی با این فیلترها نیست.</p>}
        </>}
        {section === 2 && <CafeInfo info={info} save={setInfo} />}
        {section === 3 && <Settings cafe={info.name} settings={settings} update={setSettings}
          logout={logout} busy={busy} error={error} />}
      </div>
      <div className="dash-footer">
        <nav style={{ "--index": section } as React.CSSProperties} aria-label="بخش‌های مدیریت">
          {links.map(([icon, label], i) => (
            <button key={icon} aria-label={label} aria-current={i === section ? "page" : undefined}
              onClick={() => navigate(i)}>
              <Icon name={icon} />
            </button>
          ))}
        </nav>
      </div>
      {section === 1 && <QuickActions select={action => {
        if (action === "item") {
          edit({ id: "", name: "", category, price: 0, description: "", image: "", available: true });
        } else setAdding(action);
      }} />}
      {adding === "category" && <div className="item-browser categories quick-category">
        <CategoryForm original="" count={0} categories={categories} close={() => setAdding(undefined)}
          showItems={name => navigate(1, 0, name)}
          update={(next, message) => { setCategories(next); notify(message); }} />
      </div>}
      {adding === "banner" && <BannerForm products={products} close={() => setAdding(undefined)}
        save={banner => {
          setBanners([banner, ...banners]);
          if (tab === 2) scroll.current?.scrollTo(0, 0);
          setAdding(undefined);
          notify("بنر اضافه شد");
        }} />}
      {editing && <EditItem item={editing} categories={categories} close={() => edit(undefined)}
        save={updated => {
          if (!editing.id && updated) {
            setProducts([updated, ...products]);
            scroll.current?.scrollTo(0, 0);
          } else {
            setProducts(products.flatMap(p => p.id !== editing.id ? [p] : updated ? [updated] : []));
          }
          edit(undefined);
          notify(!editing.id ? "آیتم اضافه شد" : updated ? "تغییرات ذخیره شد" : "آیتم حذف شد");
        }} />}
      {publication.status && <div className="dash-toast" role="status">
        {publication.status}
        {publication.status !== "در حال ذخیره…" && <button onClick={publication.retry}>تلاش مجدد</button>}
      </div>}
      {!publication.status && notice && <div className="dash-toast" role="status">{notice}{section === 1 && tab !== 0 && <CircleCheck size={20} />}</div>}
    </div>
  );
}

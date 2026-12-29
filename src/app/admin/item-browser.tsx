import { useReorder } from "./use-reorder";
import Image from "next/image";
import { useState } from "react";
import { normalizeSearch, searchProducts } from "@/lib/search";
import { Icon, type Item } from "./item-form";
import "./item-browser.css";

type Edit = (item: Item) => void;

export function ProductCard({ product, edit }: { product: Item; edit: Edit }) {
  return (
    <button className="menu-card" onClick={() => edit(product)} aria-label={`ویرایش ${product.name}`}>
      <span className="menu-product-photo">
        <Image src={product.image} width={156} height={117} alt="" unoptimized />
      </span>
      <span className="menu-card-title">{product.name}</span>
      <span className="menu-card-bottom">
        <span>{product.hidden ? "پنهان" : product.available ? product.price.toLocaleString("fa-IR") + " تومان" : "ناموجود"}</span>
        <span className="dash-pencil"><Icon name="edit" /></span>
      </span>
    </button>
  );
}

type Props = {
  products: Item[];
  categories: string[];
  category: string;
  filter: (name: string) => void;
  edit: Edit;
  reorder: (next: Item[]) => void;
};

export function ItemBrowser({ products, categories, category, filter, edit, reorder }: Props) {
  const [query, search] = useState("");
  const [list, setList] = useState(false);
  const { draft, setDraft, bindings, grid } = useReorder<Item>(list ? 1 : 2);
  const matches = normalizeSearch(query) ? searchProducts(query, products) : products;
  const visible = draft ?? matches.filter(p => !category || p.category === category);

  function commit() {
    if (!draft) return;
    // Keep products outside the current category in their original slots.
    const selected = new Set(draft);
    let index = 0;
    reorder(products.map(item => selected.has(item) ? draft[index++] : item));
    setDraft(undefined);
  }

  return (
    <div className="item-browser" data-list={list}>
      <label className="item-search">
        <Icon name="search" />
        <input type="search" aria-label="جستجوی آیتم‌ها" placeholder="جستجوی آیتم‌ها"
          value={query} disabled={!!draft} onChange={event => search(event.target.value)} />
        {query && <button aria-label="پاک کردن جستجو" onClick={() => search("")}><Icon name="close" /></button>}
      </label>
      <div className="dash-chips">
        {["", ...categories].map(name => (
          <button key={name} disabled={!!draft} aria-pressed={category === name}
            onClick={() => filter(name)}>{name || "همه"}</button>
        ))}
      </div>
      <div className="item-tools">
        {draft ? <>
          <button onClick={() => setDraft(undefined)}><Icon name="cancel" />لغو</button>
          <span>بکشید و جابجا کنید</span>
          <button className="save-order" onClick={commit}><Icon name="done" />ذخیره</button>
        </> : <>
          {normalizeSearch(query) ? <span className="search-summary">نتایج جست‌وجو برای «{query.trim()}»</span> :
          <button disabled={visible.length < 2} onClick={() => setDraft(visible)}>
            <Icon name="move" />تغییر ترتیب
          </button>}
          <div className="item-layout">
            {[false, true].map(mode => (
              <button key={String(mode)} aria-label={mode ? "فهرستی" : "شبکه‌ای"}
                aria-pressed={list === mode} onClick={() => setList(mode)}>
                <Icon name={mode ? "list" : "grid"} />
              </button>
            ))}
          </div>
        </>}
      </div>
      <div key={category} className="dash-products" {...(draft && grid)}>
        {visible.map((product, i) => draft ? (
          <button className="menu-card order-card" key={product.id} {...bindings(i)} aria-label={`جابجایی ${product.name}`}>
            <span className="menu-product-photo">
              <Image src={product.image} width={156} height={96} draggable={false} unoptimized alt="" />
            </span>
            <span className="menu-card-title">{product.name}</span>
            <span className="dash-pencil"><Icon name="grip" /></span>
          </button>
        ) : <ProductCard key={product.id} product={product} edit={edit} />)}
      </div>
      {!visible.length && <p className="items-empty">{query ? "آیتمی پیدا نشد" : "آیتمی در این دسته نیست."}</p>}
    </div>
  );
}

"use client";

import Image from "next/image";
import BannerPersian from "./banner-persian";
import BottomNavigation from "./bottom-navigation";
import FavoritesOverlay from "./favorites-overlay";
import ProductCard from "./product-card";
import ProductDetails from "./product-details";
import SearchOverlay from "./search-overlay";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { categories, products, type Product } from "../lib/menu-products";

const fa = (value: number) => new Intl.NumberFormat("fa-IR").format(value);
const UNAVAILABLE_SAMPLE_KEY = "vohu-unavailable-sample-added-v2";

export default function HomePage() {
  const [category, setCategory] = useState(categories[0]);
  const [panel, setPanel] = useState<"search" | "favorites" | "product" | null>(null);
  const [selected, setSelected] = useState<Product>(products[0]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [favoritePulse, setFavoritePulse] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const swipe = useRef<{ id: number; x: number; y: number; horizontal: boolean } | null>(null);
  const suppressProductClick = useRef(false);
  const categoryButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const productGrid = useRef<HTMLDivElement>(null);
  const previousCategory = useRef(category);
  useLayoutEffect(() => {
    if (previousCategory.current === category) return;
    previousCategory.current = category;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animations = Array.from(productGrid.current?.children ?? []).map((card, index) =>
      card.animate(
        [
          { opacity: 0, transform: "translateY(24px) scale(.92)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 500, delay: index * 55, easing: "cubic-bezier(.34, 1.3, .64, 1)", fill: "backwards" },
      ),
    );
    return () => animations.forEach(animation => animation.cancel());
  }, [category]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored: unknown = JSON.parse(localStorage.getItem("vohu-favorites") || "[]");
        const entries = Array.isArray(stored)
          ? stored.filter((id): id is string => typeof id === "string").map(id => [id, 1] as const)
          : stored && typeof stored === "object" ? Object.entries(stored) : [];
        const restored: Record<string, number> = {};
        for (const [rawId, rawCount] of entries) {
          const id = /^frappe-[1-5]$/.test(rawId) ? "frappe-0" : rawId;
          if (!products.some(product => product.id === id)) continue;
          const count = Math.max(0, Math.floor(Number(rawCount)));
          if (Number.isFinite(count) && count > 0) restored[id] = count;
        }
        if (localStorage.getItem(UNAVAILABLE_SAMPLE_KEY) !== "1") {
          restored.mocha = restored.mocha || 2;
          localStorage.setItem(UNAVAILABLE_SAMPLE_KEY, "1");
        }
        setQuantities(restored);
      } catch {
        setQuantities({});
      }
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem("vohu-favorites", JSON.stringify(quantities)); }, [quantities, loaded]);
  useEffect(() => { if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  const changeQuantity = (id: string, quantity: number) => {
    if (quantity > 0 && !quantities[id]) setFavoritePulse(current => current + 1);
    setQuantities(current => {
      const next = { ...current };
      if (quantity > 0) next[id] = Math.floor(quantity);
      else delete next[id];
      return next;
    });
  };
  const moveCategory = (direction: number) => {
    const next = categories.indexOf(category) + direction;
    if (next < 0 || next >= categories.length) return;
    setCategory(categories[next]);
    categoryButtons.current[next]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };
  const openProduct = (product: Product) => { setSelected(product); setPanel("product"); };
  const savedProducts = products.filter(product => (quantities[product.id] ?? 0) > 0);
  const categoryProducts = products.filter(product => product.category === category);
  return <main className="menu-screen">
    <div className="menu-top">
      <header className="menu-header"><h1>کافه وُهو</h1></header>
      <nav className="menu-categories" aria-label="دسته‌بندی منو"><button type="button" onClick={() => setPanel("search")} className="menu-search" aria-label="جست‌وجو در منو"><span className="menu-search-icon" aria-hidden="true"><Image src="/figma/category-search.svg" alt="" width={19} height={19} unoptimized /></span></button>{categories.map((item, index) => <button key={item} ref={element => { categoryButtons.current[index] = element; }} type="button" onClick={() => setCategory(item)} aria-current={category === item ? "page" : undefined} className={`menu-category${category === item ? " is-active" : ""}`}><span className="menu-category-fill" aria-hidden="true" /><span className="menu-category-label">{item}</span></button>)}</nav>
    </div>
    <BannerPersian onOpenProduct={id => { const product = products.find(item => item.id === id); if (product) openProduct(product); }} />
    <section className="menu-products-scroll" aria-label={`محصولات ${category}`} key={category}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
        suppressProductClick.current = false;
      }}
      onPointerMove={event => {
        const start = swipe.current;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) start.horizontal = true;
        if (start.horizontal) suppressProductClick.current = true;
      }}
      onPointerUp={event => {
        const start = swipe.current;
        if (!start || start.id !== event.pointerId) return;
        swipe.current = null;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (start.horizontal && Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.2) moveCategory(dx < 0 ? -1 : 1);
        if (start.horizontal) window.setTimeout(() => { suppressProductClick.current = false; }, 0);
      }}
      onPointerCancel={() => { swipe.current = null; suppressProductClick.current = false; }}
      onClickCapture={event => {
        if (suppressProductClick.current) { event.preventDefault(); event.stopPropagation(); suppressProductClick.current = false; }
      }}>
      <div className="menu-products" ref={productGrid}>
        {categoryProducts.map(product => (
          <ProductCard key={product.id} product={product} quantity={quantities[product.id] ?? 0}
            onOpen={() => openProduct(product)} onQuantityChange={quantity => changeQuantity(product.id, quantity)} />
        ))}
        {categoryProducts.length === 0 && <p className="menu-empty">محصولات این بخش به‌زودی اضافه می‌شوند.</p>}
      </div>
    </section>
    <div className="menu-bottom" dir="ltr"><button type="button" onClick={() => setPanel("favorites")} className="menu-favorites" aria-label={`آیتم‌های ذخیره‌شده، ${savedProducts.length} محصول`}><span key={favoritePulse} className={`menu-favorites-bookmark${favoritePulse ? " is-celebrating" : ""}`}><Image src="/figma/favorites-bookmark.svg" alt="" width={40} height={40} unoptimized /></span>{savedProducts.length > 0 && <span key={`badge-${favoritePulse}`} className={`menu-badge${favoritePulse ? " is-celebrating" : ""}`}>{fa(savedProducts.length)}</span>}</button><BottomNavigation active="menu" className="menu-navigation" /></div>
    {panel === "search" && <SearchOverlay products={products} quantities={quantities} onQuantityChange={changeQuantity} onOpen={id => { const product = products.find(item => item.id === id); if (product) openProduct(product); }} onClose={() => setPanel(null)} />}
    {panel === "product" && <ProductDetails product={selected} quantity={quantities[selected.id] ?? 0}
      onQuantityChange={quantity => changeQuantity(selected.id, quantity)} onClose={() => setPanel(null)} />}
    {panel === "favorites" && (
      <FavoritesOverlay products={savedProducts} quantities={quantities}
        onQuantityChange={changeQuantity} onOpen={openProduct} onClose={() => setPanel(null)} />
    )}
  </main>;
}







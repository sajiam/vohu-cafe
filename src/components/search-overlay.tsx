"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Product } from "../lib/menu-products";
import ProductCard from "./product-card";
import OverlaySheet from "./overlay-sheet";
import useSmoothWheelScroll from "./use-smooth-wheel-scroll";

const RECENT_SEARCHES_KEY = "vohu-recent-searches";
const formatCount = new Intl.NumberFormat("fa-IR");

export default function SearchOverlay({ products, quantities, onQuantityChange, onOpen, onClose }: {
  products: Product[]; quantities: Record<string, number>; onQuantityChange: (id: string, quantity: number) => void; onOpen: (id: string) => void; onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const nextProduct = useRef<string | null>(null);
  const searchTerm = query.trim();
  const results = searchTerm ? products.filter(product => product.name.includes(searchTerm)) : [];
  const state = searchTerm ? (results.length ? "results" : "no-matches") : recent.length ? "recent" : "default";
  const { scrollRef: resultsList, cancel: cancelWheelScroll } = useSmoothWheelScroll(state === "results");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored: unknown = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
        if (Array.isArray(stored)) setRecent(stored.filter((term): term is string => typeof term === "string" && !!term.trim()).slice(0, 5));
      } catch {
        setRecent([]);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function rememberSearch(term: string) {
    const value = term.trim();
    if (!value) return;
    const next = [value, ...recent.filter(item => item !== value)].slice(0, 5);
    setRecent(next);
    try { localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next)); } catch {}
  }

  function clearRecent() {
    setRecent([]);
    try { localStorage.removeItem(RECENT_SEARCHES_KEY); } catch {}
  }

  return (
    <OverlaySheet position="top" className={`search-sheet search-sheet-${state}`} label="جست‌وجو در محصولات"
      onEnter={() => input.current?.focus({ preventScroll: true })}
      onExit={() => {
        rememberSearch(searchTerm);
        if (nextProduct.current) onOpen(nextProduct.current);
        else onClose();
      }}>
      {close => <>
        <div className="search-drag-zone" data-sheet-drag aria-hidden="true" />
        <div className="search-toolbar" dir="ltr">
          <button type="button" className="search-close" onClick={close} aria-label="بستن جست‌وجو"><Image src="/figma/search-close-fill.svg" alt="" width={24} height={24} unoptimized /></button>
          <div className="search-field" dir="rtl">
            {!query && <span className="search-field-icon" aria-hidden="true"><Image src="/figma/search-field.svg" alt="" width={17} height={17} unoptimized /></span>}
            <input ref={input} value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === "Enter") rememberSearch(query); }} placeholder="جست‌وجو برای قهوه..." aria-label="نام محصول" />
            {query && <button type="button" className="search-clear" onPointerDown={event => event.preventDefault()} onClick={() => { setQuery(""); input.current?.focus({ preventScroll: true }); }} aria-label="پاک کردن متن جست‌وجو"><Image src="/figma/search-close-fill.svg" alt="" width={14} height={14} unoptimized /></button>}
          </div>
        </div>
        {state === "default" && <div className="search-empty" data-sheet-drag><p>دنبال چی می‌گردی؟</p><p>نام غذا یا نوشیدنی دلخواهتان را جست‌وجو کنید.</p></div>}
        {state === "recent" && <div className="search-recent" data-sheet-drag>
          <div className="search-recent-heading"><strong>جست‌وجو</strong><button type="button" onClick={clearRecent}>پاک کردن</button></div>
          <div className="search-recent-list">{recent.map(term => <button key={term} type="button" onClick={() => { setQuery(term); input.current?.focus({ preventScroll: true }); }}><Image src="/figma/search-clock.svg" alt="" width={18} height={18} unoptimized /><span>{term}</span></button>)}</div>
        </div>}
        {state === "results" && <>
          <div className="search-results-heading" data-sheet-drag><p>نتایج جست‌وجو برای «{searchTerm}»</p><span>{formatCount.format(results.length)} محصول</span></div>
          <div ref={resultsList} className="search-results menu-products" data-sheet-scroll data-sheet-momentum onPointerDown={cancelWheelScroll}>
            {results.map(product => (
              <ProductCard key={product.id} product={product} quantity={quantities[product.id] ?? 0} onQuantityChange={quantity => onQuantityChange(product.id, quantity)}
                onOpen={() => { rememberSearch(searchTerm); nextProduct.current = product.id; close(); }} />
            ))}
          </div>
        </>}
        {state === "no-matches" && <div className="search-empty search-no-matches" data-sheet-drag role="status"><p>نتیجه‌ای برای «{searchTerm}» پیدا نشد</p><p>املای عبارت را بررسی کنید<br />یا عبارت دیگری بنویسید.</p></div>}
        <div className="search-handle" data-sheet-drag aria-hidden="true" />
      </>}
    </OverlaySheet>
  );
}


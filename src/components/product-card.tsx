"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Product } from "../lib/menu-products";

const formatPrice = new Intl.NumberFormat("fa-IR");

export default function ProductCard({ product, quantity, onOpen, onQuantityChange }: {
  product: Product;
  quantity: number;
  onOpen: () => void;
  onQuantityChange: (quantity: number) => void;
}) {
  const [opening, setOpening] = useState(false);
  const openingTimer = useRef<number | null>(null);
  const [countMotion, setCountMotion] = useState<{ from: number; to: number; direction: "up" | "down"; id: number } | null>(null);
  const countMotionTimer = useRef<number | null>(null);
  const countMotionId = useRef(0);
  const plusButton = useRef<HTMLButtonElement>(null);

  useEffect(() => () => {
    if (openingTimer.current !== null) window.clearTimeout(openingTimer.current);
    if (countMotionTimer.current !== null) window.clearTimeout(countMotionTimer.current);
  }, []);

  function changeCount(next: number) {
    if (countMotionTimer.current !== null) window.clearTimeout(countMotionTimer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCountMotion(null);
    } else {
      setCountMotion({ from: quantity, to: next, direction: next > quantity ? "up" : "down", id: ++countMotionId.current });
      countMotionTimer.current = window.setTimeout(() => {
        countMotionTimer.current = null;
        setCountMotion(null);
      }, 350);
    }
    onQuantityChange(next);
    if (next === 0) window.requestAnimationFrame(() => plusButton.current?.focus({ preventScroll: true }));
  }

  function openDetails() {
    if (openingTimer.current !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpen();
      return;
    }
    setOpening(true);
    openingTimer.current = window.setTimeout(() => {
      openingTimer.current = null;
      onOpen();
      setOpening(false);
    }, 140);
  }

  return (
    <article className={`menu-card${opening ? " is-opening" : ""}`} dir="rtl">
      <button type="button" onClick={openDetails} className="menu-product-photo" aria-label={`جزئیات ${product.name}`}>
        <Image src={product.image} alt={product.name} width={157} height={117} />
      </button>
      <button type="button" onClick={openDetails} className="menu-card-title">{product.name}</button>
      <div className="menu-card-bottom" dir="ltr">
        <div className={`menu-stepper${quantity > 0 ? " is-selected" : ""}`} aria-label={`تعداد ${product.name}`}>
          <button type="button" className="menu-stepper-minus" onClick={() => changeCount(quantity - 1)} disabled={!product.available || quantity === 0} tabIndex={quantity > 0 ? 0 : -1} aria-label={`کم کردن ${product.name}`}><Image src="/figma/stepper-minus.svg" alt="" width={18} height={18} unoptimized /></button>
          <span className={`menu-stepper-count${quantity > 0 || countMotion ? " is-visible" : ""}`} aria-live="polite" aria-hidden={quantity === 0}>
            {countMotion?.to === quantity && countMotion.from > 0 && <b key={`old-${countMotion.id}`} className={`is-leaving-${countMotion.direction}`} aria-hidden="true">{formatPrice.format(countMotion.from)}</b>}
            {quantity > 0 && <b key={countMotion?.to === quantity ? `new-${countMotion.id}` : "current"} className={countMotion?.to === quantity ? `is-entering-${countMotion.direction}` : undefined}>{formatPrice.format(quantity)}</b>}
          </span>
          <button ref={plusButton} type="button" className="menu-stepper-plus" onClick={() => changeCount(quantity + 1)} disabled={!product.available} aria-label={product.available ? quantity > 0 ? `زیاد کردن ${product.name}` : `افزودن ${product.name}` : `${product.name} ناموجود است`}><Image src="/figma/stepper-plus.svg" alt="" width={18} height={18} unoptimized /></button>
        </div>
        {product.available ? (
          <p className="menu-card-price" dir="ltr"><span>تومان</span><strong>{formatPrice.format(quantity > 0 ? product.price / 1000 : product.price)}</strong></p>
        ) : <p className="product-stock-label" dir="rtl">ناموجود</p>}
      </div>
    </article>
  );
}

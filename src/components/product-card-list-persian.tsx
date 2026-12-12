"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Product } from "../lib/menu-products";

const formatPrice = new Intl.NumberFormat("fa-IR");

export default function ProductCardListPersian({ product, quantity, onOpen, onQuantityChange, onDelete }: {
  product: Product;
  quantity: number;
  onOpen: () => void;
  onQuantityChange: (quantity: number) => void;
  onDelete: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const [dragX, setDragX] = useState<number | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  return (
    <div className="favorites-card-swipe"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
        suppressClick.current = false;
      }}
      onPointerMove={event => {
        const start = gesture.current;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (!start.moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          start.moved = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        if (start.moved) {
          suppressClick.current = true;
          setDragX(Math.max(0, Math.min(160, (revealed ? 80 : 0) + dx)));
        }
      }}
      onPointerUp={event => {
        const start = gesture.current;
        if (!start || start.id !== event.pointerId) return;
        gesture.current = null;
        const dx = event.clientX - start.x;
        if (start.moved && dx > 60) {
          if (revealed) onDelete();
          else setRevealed(true);
        } else if (start.moved && dx < -45) setRevealed(false);
        setDragX(null);
        if (start.moved) window.setTimeout(() => { suppressClick.current = false; }, 0);
      }}
      onPointerCancel={() => { gesture.current = null; setDragX(null); suppressClick.current = false; }}
      onClickCapture={event => {
        if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; }
      }}>
      <button type="button" className="favorites-delete-action" onClick={onDelete} aria-label={`حذف ${product.name}`} tabIndex={revealed ? 0 : -1} aria-hidden={!revealed}>
        <Image src="/figma/trash.svg" alt="" width={20} height={20} unoptimized />
        <span>حذف</span>
      </button>
    <article className={`favorites-card${dragX !== null ? " is-dragging" : ""}`} dir="ltr"
      style={{ transform: `translateX(${dragX ?? (revealed ? 80 : 0)}px)` }}>
      <div className="favorites-card-content">
        <div className="favorites-stepper" aria-label={`تعداد ${product.name}`}>
          <button type="button" onClick={() => onQuantityChange(quantity + 1)} aria-label={`زیاد کردن ${product.name}`}>+</button>
          <span>{formatPrice.format(quantity)}</span>
          <button type="button" onClick={() => onQuantityChange(quantity - 1)} aria-label={`کم کردن ${product.name}`} disabled={quantity <= 1}>−</button>
        </div>
        <div className="favorites-card-details" dir="rtl">
          <button type="button" className="favorites-card-title" onClick={onOpen}>{product.name}</button>
          {product.available ? (
            <p className="favorites-card-price" dir="ltr"><span>تومان</span><strong>{formatPrice.format(product.price)}</strong></p>
          ) : <p className="product-stock-label">ناموجود</p>}
        </div>
      </div>
      <button type="button" className="favorites-card-photo" onClick={onOpen} aria-label={`جزئیات ${product.name}`}>
        <Image src={product.image} alt="" width={109} height={77} draggable={false} />
      </button>
    </article>
    </div>
  );
}

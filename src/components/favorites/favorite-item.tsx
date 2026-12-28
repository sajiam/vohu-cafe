"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { englishName } from "@/lib/search";
import { formatPrice } from "@/lib/format-price";
import { prefersReducedMotion } from "@/lib/motion";
import Image from "next/image";
import { type CSSProperties, useRef, useState } from "react";
import type { Product } from "@/lib/menu-products";
import RollingNumber from "@/components/shared/rolling-number";

export default function FavoriteItem({
  product,
  quantity,
  revealed,
  onRevealChange,
  onOpen,
  onQuantityChange,
  onDelete,
}: {
  product: Product;
  quantity: number;
  revealed: boolean;
  onRevealChange: (revealed: boolean) => void;
  onOpen: () => void;
  onQuantityChange: (quantity: number) => void;
  onDelete: () => void;
}) {
  const en = useEnglishMenu();
  const name = en ? englishName(product.id, product.name) : product.name;
  const [dragX, setDragX] = useState<number | null>(null);
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
    startOffset: number;
  } | null>(null);
  const suppressClick = useRef(false);
  const row = useRef<HTMLDivElement>(null);
  const deleting = useRef(false);

  async function deleteItem() {
    if (deleting.current) return;
    deleting.current = true;
    const element = row.current;
    element?.classList.add("is-removing");
    if (element && !prefersReducedMotion()) {
      try {
        await element.animate(
          [
            { transform: "none", opacity: 1 },
            { transform: en ? "translateX(-100%)" : "translateX(100%)", opacity: 0 },
          ],
          { duration: 300, easing: "ease-in", fill: "forwards" },
        ).finished;
        await element.animate([{ height: "95px" }, { height: "0px" }], {
          duration: 250,
          easing: "ease-out",
          fill: "forwards",
        }).finished;
      } catch {
        /* The panel may close while the animation is running. */
      }
    }
    onDelete();
  }

  const revealOffset = dragX ?? (revealed ? 64 : 0);
  const stepperProgress = Math.min(1, revealOffset / 64);

  return (
    <div
      ref={row}
      className={`favorites-card-swipe${revealOffset > 0 ? " is-revealed" : ""}`}
      style={{ "--favorites-swipe-offset": `${revealOffset}px` } as CSSProperties}
      onPointerDown={(event) => {
        if (
          !event.isPrimary ||
          event.button !== 0 ||
          deleting.current ||
          (event.target instanceof Element && event.target.closest("button"))
        )
          return;
        gesture.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          moved: false,
          startOffset: revealed ? 64 : 0,
        };
        suppressClick.current = false;
      }}
      onPointerMove={(event) => {
        const start = gesture.current;
        if (!start || start.id !== event.pointerId) return;
        const dx = (event.clientX - start.x) * (en ? -1 : 1);
        const dy = event.clientY - start.y;
        if (!start.moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          start.moved = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          onRevealChange(true);
        }
        if (start.moved) {
          suppressClick.current = true;
          setDragX(Math.max(0, Math.min(event.currentTarget.offsetWidth, start.startOffset + dx)));
        }
      }}
      onPointerUp={(event) => {
        const start = gesture.current;
        if (!start || start.id !== event.pointerId) return;
        gesture.current = null;
        const dx = (event.clientX - start.x) * (en ? -1 : 1);
        if (start.moved) {
          const offset = Math.max(0, Math.min(event.currentTarget.offsetWidth, start.startOffset + dx));
          if (offset > event.currentTarget.offsetWidth * 0.55) void deleteItem();
          else {
            onRevealChange(offset > 40);
            setDragX(null);
          }
        }
        if (start.moved)
          window.setTimeout(() => {
            suppressClick.current = false;
          }, 0);
      }}
      onPointerCancel={() => {
        const start = gesture.current;
        if (start?.moved) onRevealChange(start.startOffset > 0);
        gesture.current = null;
        setDragX(null);
        suppressClick.current = false;
      }}
      onClickCapture={(event) => {
        if (suppressClick.current) {
          event.preventDefault();
          event.stopPropagation();
          suppressClick.current = false;
        }
      }}
    >
      <button
        type="button"
        className="favorites-delete-action"
        onClick={() => void deleteItem()}
        aria-label={en ? `Remove ${name}` : `حذف ${name}`}
        tabIndex={revealed ? 0 : -1}
        aria-hidden={!revealed}
      >
        <Image src="/figma/favorites-delete-24.svg" alt="" width={17.85} height={18.45} unoptimized />
        <span>{en ? "Remove" : "حذف"}</span>
      </button>
      <article
        className={`favorites-card${dragX !== null ? " is-dragging" : ""}${!product.available ? " is-unavailable" : ""}`}
        dir="ltr"
        style={
          {
            "--favorites-stepper-width": `${38 * (1 - stepperProgress)}px`,
            "--favorites-stepper-border": `${1 - stepperProgress}px`,
            "--favorites-stepper-opacity": 1 - stepperProgress,
          } as CSSProperties
        }
      >
        <div className="favorites-card-content">
          <div
            className="favorites-stepper"
            aria-label={en ? `Quantity of ${name}` : `تعداد ${name}`}
            aria-hidden={revealOffset >= 40}
            style={{ pointerEvents: revealOffset >= 40 ? "none" : "auto" }}
          >
            <button
              type="button"
              onClick={() => onQuantityChange(quantity + 1)}
              disabled={!product.available}
              tabIndex={revealOffset >= 40 ? -1 : undefined}
              aria-label={en ? `Increase ${name}` : `زیاد کردن ${name}`}
            >
              <Image src="/figma/stepper-plus.svg" alt="" width={18} height={18} unoptimized />
            </button>
            <RollingNumber value={quantity} />
            <button
              type="button"
              onClick={() => (quantity > 1 ? onQuantityChange(quantity - 1) : onRevealChange(true))}
              disabled={!product.available}
              tabIndex={revealOffset >= 40 ? -1 : undefined}
              aria-label={quantity > 1 ? en ? `Decrease ${name}` : `کم کردن ${name}` : en ? `Remove ${name}` : `حذف ${name}`}
            >
              <span key={quantity > 1 ? "minus" : "trash"} className="favorites-stepper-icon">
                {quantity > 1 ? (
                  <Image src="/figma/stepper-minus.svg" alt="" width={18} height={18} unoptimized />
                ) : (
                  <Image
                    src="/figma/favorites-delete-18.svg"
                    alt=""
                    width={13.5}
                    height={13.95}
                    unoptimized
                  />
                )}
              </span>
            </button>
          </div>
          <div className="favorites-card-details" dir={en ? "ltr" : "rtl"}>
            <button type="button" className="favorites-card-title" onClick={onOpen}>
              {name}
            </button>
            {product.available ? (
              <p className="favorites-card-price" dir="ltr">
                <span>{en ? "Toman" : "تومان"}</span>
                <strong>{formatPrice(product.price, en)}</strong>
              </p>
            ) : (
              <p className="product-stock-label">{en ? "Unavailable" : "ناموجود"}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          className="favorites-card-photo"
          onClick={onOpen}
          aria-label={en ? `Details for ${name}` : `جزئیات ${name}`}
        >
          <Image unoptimized={product.image.startsWith("/api/photos")} src={product.image} alt="" width={109} height={77} draggable={false} />
        </button>
      </article>
    </div>
  );
}

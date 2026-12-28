"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { englishName } from "@/lib/search";
import { englishCategory } from "@/lib/search";
import { englishDescriptions } from "@/lib/menu-descriptions";
import { formatPrice } from "@/lib/format-price";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Product } from "@/lib/menu-products";
import OverlaySheet from "@/components/shared/overlay-sheet";
import SaveItemButton from "@/components/product/save-item-button";

export default function ProductDetails({
  product,
  quantity,
  onQuantityChange,
  onClose,
}: {
  product: Product;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onClose: () => void;
}) {
  const en = useEnglishMenu();
  const name = en ? englishName(product.id, product.name) : product.name;
  const [infoOpen, setInfoOpen] = useState(false);
  const infoTrigger = useRef<HTMLButtonElement>(null);
  const popupButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!infoOpen) return;
    popupButton.current?.focus();
    const timer = window.setTimeout(() => {
      setInfoOpen(false);
      infoTrigger.current?.focus();
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [infoOpen]);

  function closeInfo() {
    setInfoOpen(false);
    infoTrigger.current?.focus();
  }

  return (
    <>
      <OverlaySheet position="bottom" className="product-sheet" label={en ? "Product details" : "جزئیات محصول"} onExit={onClose}>
        {(close) => (
          <>
            <header className="product-sheet-header" dir="ltr" data-sheet-drag>
              <button type="button" className="product-sheet-icon" onClick={close} aria-label={en ? "Close" : "بستن"}>
                <Image src="/figma/search-close-fill.svg" alt="" width={24} height={24} unoptimized />
              </button>
              <h2 dir={en ? "ltr" : "rtl"}>{en ? englishCategory(product.category) : product.category}</h2>
              <button
                ref={infoTrigger}
                type="button"
                className="product-sheet-icon"
                onClick={() => setInfoOpen(true)}
                aria-label={en ? "Product help" : "راهنمای صفحه محصول"}
              >
                <Image src="/figma/detail-info.svg" alt="" width={24} height={24} unoptimized />
              </button>
            </header>
            <div className="product-sheet-body">
              <div className="product-sheet-photo">
                <Image
                  unoptimized={product.image.startsWith("/api/photos")} src={product.image}
                  alt={name}
                  width={343}
                  height={256}
                  draggable={false}
                />
              </div>
              <div className="product-sheet-title" dir="ltr">
                {product.available && (
                  <p>
                    <span>{en ? "Toman" : "تومان"}</span>
                    <strong>{formatPrice(product.price, en)}</strong>
                  </p>
                )}
                <h3>{name}</h3>
              </div>
              <div className="product-sheet-description" dir={en ? "ltr" : "rtl"}>
                <h4>{en ? "Description" : "توضیحات"}</h4>
                <div className="product-sheet-description-copy">
                  <p>{en ? englishDescriptions[product.id] ?? product.description : product.description}</p>
                  {!en && product.ingredients && <p>{product.ingredients}</p>}
                </div>
              </div>
              <SaveItemButton
                quantity={quantity}
                available={product.available}
                onChange={onQuantityChange}
              />
            </div>
            <div className="product-sheet-handle" data-sheet-drag aria-hidden="true" />
          </>
        )}
      </OverlaySheet>
      {infoOpen &&
        createPortal(
          <div
            className="product-info-backdrop"
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) closeInfo();
            }}
          >
            <section
              className="product-info-popup"
              role="dialog"
              aria-modal="true"
              aria-label={en ? "Product help" : "راهنمای صفحه محصول"}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.stopPropagation();
                  closeInfo();
                }
                if (event.key === "Tab") {
                  event.preventDefault();
                  popupButton.current?.focus();
                }
              }}
            >
              <button
                ref={popupButton}
                type="button"
                className="product-info-close"
                onClick={closeInfo}
                aria-label={en ? "Close help" : "بستن راهنما"}
              >
                <Image src="/figma/guide-close.svg" alt="" width={18} height={18} unoptimized />
              </button>
              <span className="product-info-heart" aria-hidden="true">
                <span />
              </span>
              <p>{en ? "Read the details and save this item to your favorites." : "اینجا میتونی جزئیات محصول رو بخونی و محصول رو تو موردعلاقه‌هات ذخیره کنی."}</p>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}

"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Product } from "@/lib/menu-products";
import OverlaySheet from "@/components/shared/overlay-sheet";
import FavoriteItem from "@/components/favorites/favorite-item";
import FavoritesSummary from "@/components/favorites/favorites-summary";
import useSmoothWheelScroll from "@/hooks/use-smooth-wheel-scroll";

const GUIDE_SEEN_KEY = "vohu-favorites-guide-seen";

export default function FavoritesOverlay({
  products,
  quantities,
  onQuantityChange,
  onOpen,
  onClose,
}: {
  products: Product[];
  quantities: Record<string, number>;
  onQuantityChange: (id: string, quantity: number) => void;
  onOpen: (product: Product) => void;
  onClose: () => void;
}) {
  const en = useEnglishMenu();
  const nextProduct = useRef<Product | null>(null);
  const infoTrigger = useRef<HTMLButtonElement>(null);
  const popupButton = useRef<HTMLButtonElement>(null);
  const { scrollRef: list, cancel: cancelWheelScroll } = useSmoothWheelScroll(products.length > 0);
  const autoGuideHandled = useRef(false);
  const [showFirstVisitGuide] = useState(() => {
    try {
      return typeof window !== "undefined" && localStorage.getItem(GUIDE_SEEN_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [infoOpen, setInfoOpen] = useState(false);
  const [revealedProductId, setRevealedProductId] = useState<string | null>(null);
  const totalCount = products.reduce((sum, product) => sum + (quantities[product.id] ?? 0), 0);
  const totalPrice = products.reduce(
    (sum, product) => sum + (product.available ? product.price * (quantities[product.id] ?? 0) : 0),
    0,
  );

  useEffect(() => {
    if (!showFirstVisitGuide || infoOpen || autoGuideHandled.current) return;
    const timer = window.setTimeout(() => {
      autoGuideHandled.current = true;
      setInfoOpen(true);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [showFirstVisitGuide, infoOpen]);

  useEffect(() => {
    if (!infoOpen) return;
    autoGuideHandled.current = true;
    try {
      localStorage.setItem(GUIDE_SEEN_KEY, "1");
    } catch {}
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
      <OverlaySheet
        position="bottom"
        className="favorites-sheet"
        label={en ? "Favorites" : "محصولات موردعلاقه"}
        closeOnDownDragAnywhere
        onExit={() => {
          if (nextProduct.current) onOpen(nextProduct.current);
          else onClose();
        }}
      >
        {(close) => (
          <>
            <header className="product-sheet-header" dir="ltr" data-sheet-drag>
              <button type="button" className="product-sheet-icon" onClick={close} aria-label={en ? "Close" : "بستن"}>
                <Image src="/figma/search-close.svg" alt="" width={24} height={24} unoptimized />
              </button>
              <h2 dir={en ? "ltr" : "rtl"}>{en ? "My favorites" : "انتخاب های من"}</h2>
              <button
                ref={infoTrigger}
                type="button"
                className="product-sheet-icon"
                onClick={() => setInfoOpen(true)}
                aria-label={en ? "Favorites help" : "راهنمای انتخاب‌های من"}
              >
                <span className="product-info-glyph" aria-hidden="true">
                  !
                </span>
              </button>
              <div className="product-sheet-handle" aria-hidden="true" />
            </header>
            {products.length === 0 ? (
              <div className="favorites-empty">
                <div className="favorites-empty-icon">
                  <Image src="/figma/heart.svg" alt="" width={40} height={40} unoptimized />
                </div>
                <div>
                  <h3>{en ? "No saved items yet" : "هنوز محصولی رو ذخیره نکردی!"}</h3>
                  <p>{en ? "Tap + to save an item." : "برای اضافه کردن هر آیتم، روی علامت + بزن."}</p>
                </div>
              </div>
            ) : (
              <>
                <div
                  ref={list}
                  className="favorites-list"
                  data-sheet-scroll
                  data-sheet-momentum
                  onPointerDown={cancelWheelScroll}
                >
                  {products.map((product) => (
                    <FavoriteItem
                      key={product.id}
                      product={product}
                      quantity={quantities[product.id] ?? 0}
                      revealed={revealedProductId === product.id}
                      onRevealChange={(isRevealed) =>
                        setRevealedProductId((current) =>
                          isRevealed ? product.id : current === product.id ? null : current,
                        )
                      }
                      onOpen={() => {
                        nextProduct.current = product;
                        close();
                      }}
                      onQuantityChange={(quantity) => onQuantityChange(product.id, quantity)}
                      onDelete={() => {
                        setRevealedProductId((current) => (current === product.id ? null : current));
                        onQuantityChange(product.id, 0);
                      }}
                    />
                  ))}
                </div>
                <div className="favorites-glass" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <FavoritesSummary totalCount={totalCount} totalPrice={totalPrice} />
              </>
            )}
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
              className="product-info-popup favorites-info-popup"
              role="dialog"
              aria-modal="true"
              aria-label={en ? "Favorites help" : "راهنمای انتخاب‌های من"}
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
              <p>
                {en ? "Review and compare your saved items here." : "محصولات مورد علاقه‌ات میاد اینجا، میتونی همشو یه جا ببینی، مقایسه کنی و بعد نشونش بدی."}
              </p>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}

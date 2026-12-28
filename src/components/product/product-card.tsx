"use client";

import { ListViewContext, useEnglishMenu } from "@/hooks/use-menu-language";
import { englishName } from "@/lib/search";
import { formatCardPrice } from "@/lib/format-price";
import { motion, prefersReducedMotion } from "@/lib/motion";
import ProductStepper from "@/components/product/product-stepper";
import Image from "next/image";
import { useContext, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/menu-products";

export default function ProductCard({
  product,
  quantity,
  onOpen,
  onQuantityChange,
}: {
  product: Product;
  quantity: number;
  onOpen: () => void;
  onQuantityChange: (quantity: number) => void;
}) {
  const en = useEnglishMenu();
  const list = useContext(ListViewContext);
  const compact = !list && quantity > 0;
  const name = en ? englishName(product.id, product.name) : product.name;
  const [opening, setOpening] = useState(false);
  const openingTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (openingTimer.current !== null) window.clearTimeout(openingTimer.current);
    },
    [],
  );
  function openDetails() {
    if (openingTimer.current !== null) return;
    if (prefersReducedMotion()) {
      onOpen();
      return;
    }
    setOpening(true);
    openingTimer.current = window.setTimeout(() => {
      openingTimer.current = null;
      onOpen();
      setOpening(false);
    }, motion.openProduct);
  }

  return (
    <article className={`menu-card${opening ? " is-opening" : ""}`} dir={en ? "ltr" : "rtl"}>
      <button
        type="button"
        onClick={openDetails}
        className="menu-product-photo"
        aria-label={en ? `Details for ${name}` : `جزئیات ${name}`}
      >
        <Image unoptimized={product.image.startsWith("/api/photos")} src={product.image} alt={name} width={157} height={117} />
      </button>
      <button type="button" onClick={openDetails} className="menu-card-title">
        {name}
      </button>
      <div className="menu-card-bottom" dir="ltr">
        <ProductStepper product={product} quantity={quantity} onQuantityChange={onQuantityChange} />
        {product.available ? (
          <p className="menu-card-price" dir="ltr">
            <span>{en ? "Toman" : "تومان"}</span>
            <strong>{formatCardPrice(product.price, list ? 0 : quantity, en)}{en && compact ? "k" : ""}</strong>
          </p>
        ) : (
          <p className="product-stock-label" dir={en ? "ltr" : "rtl"}>
            {en ? "Unavailable" : "ناموجود"}
          </p>
        )}
      </div>
    </article>
  );
}

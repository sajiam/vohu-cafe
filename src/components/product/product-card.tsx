"use client";

import { formatCardPrice } from "@/lib/format-price";
import { motion, prefersReducedMotion } from "@/lib/motion";
import ProductStepper from "@/components/product/product-stepper";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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
    <article className={`menu-card${opening ? " is-opening" : ""}`} dir="rtl">
      <button
        type="button"
        onClick={openDetails}
        className="menu-product-photo"
        aria-label={`جزئیات ${product.name}`}
      >
        <Image src={product.image} alt={product.name} width={157} height={117} />
      </button>
      <button type="button" onClick={openDetails} className="menu-card-title">
        {product.name}
      </button>
      <div className="menu-card-bottom" dir="ltr">
        <ProductStepper product={product} quantity={quantity} onQuantityChange={onQuantityChange} />
        {product.available ? (
          <p className="menu-card-price" dir="ltr">
            <span>تومان</span>
            <strong>{formatCardPrice(product.price, quantity)}</strong>
          </p>
        ) : (
          <p className="product-stock-label" dir="rtl">
            ناموجود
          </p>
        )}
      </div>
    </article>
  );
}

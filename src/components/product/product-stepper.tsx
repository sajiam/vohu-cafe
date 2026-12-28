import { useEnglishMenu } from "@/hooks/use-menu-language";
import { englishName } from "@/lib/search";
import { formatNumber } from "@/lib/format-number";
import { prefersReducedMotion } from "@/lib/motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/menu-products";

export default function ProductStepper({
  product,
  quantity,
  onQuantityChange,
}: {
  product: Product;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}) {
  const en = useEnglishMenu();
  const name = englishName(product.id, product.name);
  const [countMotion, setCountMotion] = useState<{
    from: number;
    to: number;
    direction: "up" | "down";
    id: number;
  } | null>(null);
  const countMotionTimer = useRef<number | null>(null);
  const countMotionId = useRef(0);
  const plusButton = useRef<HTMLButtonElement>(null);

  useEffect(
    () => () => {
      if (countMotionTimer.current !== null) window.clearTimeout(countMotionTimer.current);
    },
    [],
  );

  function changeCount(next: number) {
    if (countMotionTimer.current !== null) window.clearTimeout(countMotionTimer.current);
    if (prefersReducedMotion()) {
      setCountMotion(null);
    } else {
      setCountMotion({
        from: quantity,
        to: next,
        direction: next > quantity ? "up" : "down",
        id: ++countMotionId.current,
      });
      countMotionTimer.current = window.setTimeout(() => {
        countMotionTimer.current = null;
        setCountMotion(null);
      }, 350);
    }
    onQuantityChange(next);
    if (next === 0)
      window.requestAnimationFrame(() => plusButton.current?.focus({ preventScroll: true }));
  }

  return (
    <div
      className={`menu-stepper${quantity > 0 ? " is-selected" : ""}`}
      aria-label={en ? `Quantity of ${name}` : `تعداد ${product.name}`}
    >
      <button
        type="button"
        className="menu-stepper-minus"
        onClick={() => changeCount(quantity - 1)}
        disabled={!product.available || quantity === 0}
        tabIndex={quantity > 0 ? 0 : -1}
        aria-label={en ? `Decrease ${name}` : `کم کردن ${product.name}`}
      >
        <Image src="/figma/stepper-minus.svg" alt="" width={18} height={18} unoptimized />
      </button>
      <span
        className={`menu-stepper-count${quantity > 0 || countMotion ? " is-visible" : ""}`}
        aria-live="polite"
        aria-hidden={quantity === 0}
      >
        {countMotion?.to === quantity && countMotion.from > 0 && (
          <b
            key={`old-${countMotion.id}`}
            className={`is-leaving-${countMotion.direction}`}
            aria-hidden="true"
          >
            {formatNumber(countMotion.from, en)}
          </b>
        )}
        {quantity > 0 && (
          <b
            key={countMotion?.to === quantity ? `new-${countMotion.id}` : "current"}
            className={countMotion?.to === quantity ? `is-entering-${countMotion.direction}` : undefined}
          >
            {formatNumber(quantity, en)}
          </b>
        )}
      </span>
      <button
        ref={plusButton}
        type="button"
        className="menu-stepper-plus"
        onClick={() => changeCount(quantity + 1)}
        disabled={!product.available}
        aria-label={
          product.available
            ? quantity > 0
              ? en ? `Increase ${name}` : `زیاد کردن ${product.name}`
              : en ? `Add ${name}` : `افزودن ${product.name}`
            : en ? `${name} unavailable` : `${product.name} ناموجود است`
        }
      >
        <Image src="/figma/stepper-plus.svg" alt="" width={18} height={18} unoptimized />
      </button>
    </div>
  );
}

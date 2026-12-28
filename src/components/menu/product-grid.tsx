import { useEnglishMenu } from "@/hooks/use-menu-language";
import { englishCategory } from "@/lib/search";
import { prefersReducedMotion } from "@/lib/motion";
import { useLayoutEffect, useRef } from "react";
import type { Product } from "@/lib/menu-products";
import { useCategorySwipe } from "@/hooks/use-category-swipe";
import ProductCard from "@/components/product/product-card";

export default function ProductGrid({
  products,
  category,
  quantities,
  moveCategory,
  openProduct,
  changeQuantity,
}: {
  products: Product[];
  category: string | null;
  quantities: Record<string, number>;
  moveCategory: (direction: number) => void;
  openProduct: (product: Product) => void;
  changeQuantity: (id: string, n: number) => void;
}) {
  const en = useEnglishMenu();
  const swipeHandlers = useCategorySwipe(moveCategory);
  const productGrid = useRef<HTMLDivElement>(null);
  const previousCategory = useRef(category);
  useLayoutEffect(() => {
    if (previousCategory.current === category) return;
    previousCategory.current = category;
    if (prefersReducedMotion()) return;

    const animations = Array.from(productGrid.current?.children ?? []).map((card, index) =>
      card.animate(
        [
          { opacity: 0, transform: "translateY(24px) scale(.92)" },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: 500,
          delay: Math.min(index, 7) * 55,
          easing: "cubic-bezier(.34, 1.3, .64, 1)",
          fill: "backwards",
        },
      ),
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [category]);
  const categoryProducts = category === null
    ? products
    : products.filter((product) => product.category === category);
  return (
    <section
      className="menu-products-scroll"
      aria-label={category === null
        ? (en ? "All products" : "همه محصولات")
        : en ? englishCategory(category) : `محصولات ${category}`}
      key={category ?? ""}
      {...swipeHandlers}
    >
      <div className="menu-products" ref={productGrid}>
        {categoryProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            quantity={quantities[product.id] ?? 0}
            onOpen={() => openProduct(product)}
            onQuantityChange={(quantity) => changeQuantity(product.id, quantity)}
          />
        ))}
        {categoryProducts.length === 0 && (
          <p className="menu-empty">{en ? "More items coming soon." : "محصولات این بخش به‌زودی اضافه می‌شوند."}</p>
        )}
      </div>
    </section>
  );
}

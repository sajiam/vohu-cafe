"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { formatNumber } from "@/lib/format-number";
import Image from "next/image";
import BannerCarousel from "@/components/menu/banner-carousel";
import BottomNavigation from "@/components/navigation/bottom-navigation";
import FavoritesOverlay from "@/components/favorites/favorites-overlay";
import MenuHeader from "@/components/menu/menu-header";
import ProductGrid from "@/components/menu/product-grid";
import { useFavorites } from "@/hooks/use-favorites";
import { useBannerLayer } from "@/hooks/use-banner-layer";
import ProductDetails from "@/components/product/product-details";
import SearchOverlay from "@/components/search/search-overlay";
import { useRef, useState } from "react";

import { categories, products, type Product } from "@/lib/menu-products";

export default function MenuPage() {
  const en = useEnglishMenu();
  const [category, setCategory] = useState(categories[0]);
  const [panel, setPanel] = useState<"search" | "favorites" | "product" | null>(null);
  const [selected, setSelected] = useState<Product>(products[0]);
  const menu = useBannerLayer();
  const { quantities, favoritePulse, changeQuantity, savedProducts } = useFavorites();
  const categoryButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const moveCategory = (direction: number) => {
    const next = categories.indexOf(category) + direction;
    if (next < 0 || next >= categories.length) return;
    setCategory(categories[next]);
    categoryButtons.current[next]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };
  const openProduct = (product: Product) => {
    setSelected(product);
    setPanel("product");
  };
  const openById = (id: string) => {
    const product = products.find((item) => item.id === id);
    if (product) openProduct(product);
  };
  return (
    <main ref={menu} className="menu-screen">
      <MenuHeader
        category={category}
        setCategory={setCategory}
        categoryButtons={categoryButtons}
        onSearch={() => setPanel("search")}
      />
      <BannerCarousel onOpenProduct={openById} />
      <ProductGrid
        category={category}
        quantities={quantities}
        moveCategory={moveCategory}
        openProduct={openProduct}
        changeQuantity={changeQuantity}
      />
      <div className="menu-bottom" dir="ltr">
        <button
          type="button"
          onClick={() => setPanel("favorites")}
          className="menu-favorites"
          aria-label={en ? `Saved items, ${savedProducts.length}` : `آیتم‌های ذخیره‌شده، ${savedProducts.length} محصول`}
        >
          <span
            key={favoritePulse}
            className={`menu-favorites-bookmark${favoritePulse ? " is-celebrating" : ""}`}
          >
            <Image src="/figma/favorites-bookmark.svg" alt="" width={32} height={32} unoptimized />
          </span>
          {savedProducts.length > 0 && (
            <span
              key={`badge-${favoritePulse}`}
              className={`menu-badge${favoritePulse ? " is-celebrating" : ""}`}
            >
              {formatNumber(savedProducts.length, en)}
            </span>
          )}
        </button>
        <BottomNavigation active="menu" className="menu-navigation" />
      </div>
      {panel === "search" && (
        <SearchOverlay
          quantities={quantities}
          onQuantityChange={changeQuantity}
          onOpen={openById}
          onClose={() => setPanel(null)}
        />
      )}
      {panel === "product" && (
        <ProductDetails
          product={selected}
          quantity={quantities[selected.id] ?? 0}
          onQuantityChange={(quantity) => changeQuantity(selected.id, quantity)}
          onClose={() => setPanel(null)}
        />
      )}
      {panel === "favorites" && (
        <FavoritesOverlay
          products={savedProducts}
          quantities={quantities}
          onQuantityChange={changeQuantity}
          onOpen={openProduct}
          onClose={() => setPanel(null)}
        />
      )}
    </main>
  );
}

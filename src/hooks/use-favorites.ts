import { useEffect, useRef, useState } from "react";
import { loadFavorites, saveFavorites } from "@/lib/favorites";
import { products as defaults } from "@/lib/menu-products";

export function useFavorites(products = defaults) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const latestFavorites = useRef<Record<string, number> | null>(null);
  const [favoritePulse, setFavoritePulse] = useState(0);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      latestFavorites.current ??= loadFavorites(products);
      // A fresh visit already has an empty grid. Avoid rendering every card twice.
      if (Object.keys(latestFavorites.current).length) setQuantities(latestFavorites.current);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [products]);
  const changeQuantity = (id: string, quantity: number) => {
    if (quantity > 0 && !quantities[id]) setFavoritePulse((current) => current + 1);
    const next = { ...(latestFavorites.current ?? loadFavorites(products)) };
    if (quantity > 0) next[id] = Math.floor(quantity);
    else delete next[id];
    latestFavorites.current = next;
    setQuantities(next);
    saveFavorites(next);
  };
  const savedProducts = products.filter((product) => (quantities[product.id] ?? 0) > 0);
  return { quantities, favoritePulse, changeQuantity, savedProducts };
}

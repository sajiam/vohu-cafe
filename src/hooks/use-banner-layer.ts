import { useLayoutEffect, useRef } from "react";

export function useBannerLayer() {
  const menu = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const syncBannerLayer = () => {
      menu.current?.toggleAttribute("data-at-top", window.scrollY <= 0);
    };
    syncBannerLayer();
    window.addEventListener("scroll", syncBannerLayer, { passive: true });
    return () => window.removeEventListener("scroll", syncBannerLayer);
  }, []);

  return menu;
}

import { useRef, type HTMLAttributes } from "react";

export function useCategorySwipe(
  moveCategory: (direction: number) => void,
): HTMLAttributes<HTMLElement> {
  const swipe = useRef<{ id: number; x: number; y: number; horizontal: boolean } | null>(null);
  const suppressProductClick = useRef(false);
  return {
    onPointerDown: (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
      suppressProductClick.current = false;
    },
    onPointerMove: (event) => {
      const start = swipe.current;
      if (!start || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) start.horizontal = true;
      if (start.horizontal) suppressProductClick.current = true;
    },
    onPointerUp: (event) => {
      const start = swipe.current;
      if (!start || start.id !== event.pointerId) return;
      swipe.current = null;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (start.horizontal && Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.2)
        moveCategory(Math.sign(dx) * (document.documentElement.dir === "ltr" ? -1 : 1));
      if (start.horizontal)
        window.setTimeout(() => {
          suppressProductClick.current = false;
        }, 0);
    },
    onPointerCancel: () => {
      swipe.current = null;
      suppressProductClick.current = false;
    },
    onClickCapture: (event) => {
      if (suppressProductClick.current) {
        event.preventDefault();
        event.stopPropagation();
        suppressProductClick.current = false;
      }
    },
  };
}

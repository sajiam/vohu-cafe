import { useState, useEffect, useRef, type HTMLAttributes } from "react";
import { motion, prefersReducedMotion } from "@/lib/motion";

// Physical positions from left to right, matching the indicator dots in Figma.
const originalPositions = [2, 0, 1];
const slideGap = 20;
const autoAdvanceDelay = 3000;

function followingSlideOffset(dragOffset: number) {
  return dragOffset * 1.35;
}

function dragRotation(dragOffset: number) {
  return dragOffset / 35;
}

function incomingRotation(dragOffset: number) {
  return (-dragRotation(dragOffset) * 5) / 9;
}

export function useBannerCarousel(onOpenProduct: (id: string) => void, count: number) {
  const positions = count === 3 ? originalPositions : Array.from({ length: count }, (_, i) => i);
  const [active, setActive] = useState(0);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [opening, setOpening] = useState(false);
  const busy = useRef(false);
  const openingTimer = useRef<number | null>(null);
  const slides = useRef<(HTMLButtonElement | null)[]>([]);
  const gesture = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  useEffect(
    () => () => {
      if (openingTimer.current !== null) window.clearTimeout(openingTimer.current);
    },
    [],
  );

  function openBanner(id: string) {
    if (openingTimer.current !== null) return;
    if (prefersReducedMotion()) {
      onOpenProduct(id);
      return;
    }
    setOpening(true);
    openingTimer.current = window.setTimeout(() => {
      openingTimer.current = null;
      onOpenProduct(id);
      setOpening(false);
    }, motion.openProduct);
  }

  function neighbor(direction: number) {
    return positions[positions.indexOf(active) + direction] ?? null;
  }

  async function change(next: number, throwDirection: number, dragOffset = 0) {
    if (busy.current || next === active) return;
    busy.current = true;
    setAnimating(true);
    const reduced = prefersReducedMotion();
    const duration = reduced ? 1 : motion.carousel.slide;
    const outgoing = slides.current[active];
    const incoming = slides.current[next];
    const width = outgoing?.clientWidth || 358;
    const slotDistance = Math.abs(positions.indexOf(next) - positions.indexOf(active));
    const throwDistance = width * 1.172 + slotDistance * (width + slideGap);
    const fromDrag = dragOffset !== 0 && slotDistance === 1;
    if (outgoing) outgoing.style.zIndex = "3";
    if (incoming) incoming.style.zIndex = "2";
    const out = outgoing?.animate(
      [
        { transform: `translateX(${dragOffset * 1.35}px) rotate(${dragRotation(dragOffset)}deg)` },
        {
          transform: `translateX(${throwDirection * throwDistance}px) rotate(${throwDirection * 9}deg) scale(.92)`,
        },
      ],
      { duration, easing: motion.carousel.easing, fill: "forwards" },
    );
    const outFade = outgoing?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: reduced ? 1 : motion.carousel.fade,
      fill: "forwards",
    });
    const entrance = incoming?.animate(
      [
        {
          transform: fromDrag
            ? `translateX(${followingSlideOffset(dragOffset)}px) rotate(${incomingRotation(dragOffset)}deg)`
            : "scale(.94)",
        },
        { transform: fromDrag ? "translateX(0) rotate(0deg)" : "scale(1)" },
      ],
      { duration, easing: motion.carousel.easing, fill: "forwards" },
    );
    const entranceFade = incoming?.animate([{ opacity: fromDrag ? 1 : 0 }, { opacity: 1 }], {
      duration: reduced ? 1 : motion.carousel.fade,
      fill: "forwards",
    });
    setActive(next);
    setOffset(0);
    setDragging(false);
    await Promise.allSettled([
      out?.finished,
      outFade?.finished,
      entrance?.finished,
      entranceFade?.finished,
    ]);
    requestAnimationFrame(() => {
      out?.cancel();
      outFade?.cancel();
      entrance?.cancel();
      entranceFade?.cancel();
      if (outgoing) outgoing.style.zIndex = "";
      if (incoming) incoming.style.zIndex = "";
      busy.current = false;
      setAnimating(false);
    });
  }

  const changeRef = useRef(change);
  useEffect(() => {
    changeRef.current = change;
  });
  useEffect(() => {
    if (count < 2 || interacting || dragging || opening) return;
    let timer: number;
    const advance = () => {
      if (document.visibilityState === "visible" && !busy.current) {
        void changeRef.current((active + 1) % count, -1);
      } else {
        timer = window.setTimeout(advance, autoAdvanceDelay);
      }
    };
    timer = window.setTimeout(advance, autoAdvanceDelay);
    return () => window.clearTimeout(timer);
  }, [active, dragging, interacting, opening, count]);

  const preview = dragging && offset !== 0 ? neighbor(offset > 0 ? -1 : 1) : null;

  const handlers: HTMLAttributes<HTMLElement> = {
    onKeyDown: (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const physicalDirection = event.key === "ArrowLeft" ? -1 : 1;
      const next = neighbor(physicalDirection);
      if (next !== null) void change(next, -physicalDirection);
    },
    onPointerDown: (event) => {
      if (!event.isPrimary || event.button !== 0 || busy.current) return;
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      suppressClick.current = false;
      setInteracting(true);
    },
    onPointerMove: (event) => {
      const start = gesture.current;
      if (!start || start.id !== event.pointerId || busy.current) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (!start.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        start.moved = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
      }
      if (start.moved) {
        suppressClick.current = true;
        const next = neighbor(dx > 0 ? -1 : 1);
        setOffset(next === null ? dx * 0.15 : dx);
      }
    },
    onPointerUp: (event) => {
      const start = gesture.current;
      if (!start || start.id !== event.pointerId) return;
      gesture.current = null;
      setInteracting(false);
      const dx = event.clientX - start.x;
      const next = neighbor(dx > 0 ? -1 : 1);
      if (start.moved && Math.abs(dx) > 45 && next !== null) void change(next, Math.sign(dx), dx);
      else {
        setDragging(false);
        setOffset(0);
      }
      if (start.moved)
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 0);
    },
    onPointerCancel: () => {
      gesture.current = null;
      suppressClick.current = false;
      setInteracting(false);
      setDragging(false);
      setOffset(0);
    },
    onClickCapture: (event) => {
      if (suppressClick.current || busy.current) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }
    },
  };
  function transformFor(index: number) {
    if (active === index)
      return { transform: `translateX(${offset * 1.35}px) rotate(${dragRotation(offset)}deg)` };
    if (preview === index)
      return {
        transform: `translateX(${followingSlideOffset(offset)}px) rotate(${incomingRotation(offset)}deg)`,
      };
  }
  return {
    positions,
    active,
    offset,
    dragging,
    animating,
    opening,
    slides,
    preview,
    handlers,
    transformFor,
    openBanner,
    change,
  };
}

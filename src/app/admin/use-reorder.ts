import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { flushSync } from "react-dom";

type Point = { x: number; y: number };
const slot = (el: HTMLElement) => ({ x: el.offsetLeft, y: el.offsetTop });
const motion = () => matchMedia("(prefers-reduced-motion: no-preference)").matches;

function slide(card: HTMLElement, x: number, y: number) {
  if (!motion()) return;
  card.animate([
    { transform: `translate(${x}px,${y}px)` },
    { transform: "translate(0,0)" },
  ], { duration: 400, easing: "cubic-bezier(.32,.08,.28,1)" });
}

function moved<T>(items: T[], from: number, to: number) {
  const result = items.slice();
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
}

type Drag = {
  pointer: number;
  track: (e: PointerEvent) => void;
  finish: (cancel: boolean) => void;
};

export function useReorder<T>(columns = 1) {
  const [draft, setDraft] = useState<T[]>();
  const drag = useRef<Drag | null>(null);

  useEffect(() => {
    const cancel = () => drag.current?.finish(true);
    const escape = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") cancel(); };
    window.addEventListener("keydown", escape);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
      cancel();
    };
  }, []);

  function start(e: PointerEvent<HTMLButtonElement>, from: number) {
    if (!draft || drag.current || !e.isPrimary || e.button !== 0) return;
    const card = e.currentTarget;
    const container = card.parentElement!;
    const scroller = container.closest<HTMLElement>(".dash-scroll")!;
    const original = draft;
    const origin = slot(card);
    const slots = Array.from(container.children, node => slot(node as HTMLElement));
    const bounds = scroller.getBoundingClientRect();
    const initialScroll = scroller.scrollTop;
    const startX = e.clientX, startY = e.clientY;
    let pointerX = startX, pointerY = startY;
    let current = from, frame = 0;
    let offset: Point = { x: 0, y: 0 };
    let previousTime = performance.now();
    container.setPointerCapture(e.pointerId);
    card.dataset.lifted = "true";

    // Measure layout slots independently of the cards' animated transforms.
    function render() {
      const x = origin.x + pointerX - startX;
      const y = origin.y + pointerY - startY + scroller.scrollTop - initialScroll;
      const distance = (p: Point) => Math.hypot(p.x - x, p.y - y);
      let next = current;
      slots.forEach((p, i) => {
        if (distance(p) + 10 < distance(slots[next])) next = i;
      });
      if (next !== current) {
        const siblings = Array.from(container.children) as HTMLElement[];
        const before = siblings.map(el => el.getBoundingClientRect());
        flushSync(() => setDraft(moved(original, from, next)));
        siblings.forEach((el, i) => {
          if (el === card || i < Math.min(current, next) || i > Math.max(current, next)) return;
          el.getAnimations().filter(a => !(a instanceof CSSAnimation)).forEach(a => a.cancel());
          const after = el.getBoundingClientRect();
          slide(el, before[i].left - after.left, before[i].top - after.top);
        });
        current = next;
      }
      offset = { x: x - slots[current].x, y: y - slots[current].y };
      card.style.translate = `${offset.x}px ${offset.y}px`;
    }

    function tick(time: number) {
      const elapsed = Math.min(32, time - previousTime);
      previousTime = time;
      const edge = 64;
      const speed = Math.max(0, pointerY - bounds.bottom + edge) - Math.max(0, bounds.top + edge - pointerY);
      if (speed) scroller.scrollTop += Math.max(-1, Math.min(1, speed / edge)) * elapsed * .7;
      render();
      frame = requestAnimationFrame(tick);
    }

    drag.current = {
      pointer: e.pointerId,
      track(event) {
        pointerX = event.clientX;
        pointerY = event.clientY;
      },
      finish(cancel) {
        cancelAnimationFrame(frame);
        drag.current = null;
        if (!cancel) render();
        else setDraft(original);
        delete card.dataset.lifted;
        card.style.translate = "";
        if (!cancel) slide(card, offset.x, offset.y);
        if (container.hasPointerCapture(e.pointerId)) container.releasePointerCapture(e.pointerId);
      },
    };
    frame = requestAnimationFrame(tick);
  }

  function bindings(index: number) {
    return {
      "data-order": index,
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => start(e, index),
      onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
        const delta = { ArrowRight: -1, ArrowLeft: 1, ArrowUp: -columns, ArrowDown: columns }[e.key];
        if (!draft || !delta || drag.current) return;
        e.preventDefault();
        const to = index + delta;
        if (to < 0 || to >= draft.length) return;
        const button = e.currentTarget;
        flushSync(() => setDraft(moved(draft, index, to)));
        button.focus();
        button.scrollIntoView({ block: "nearest" });
      },
    };
  }

  const grid = {
    onPointerMove(e: PointerEvent) {
      if (drag.current?.pointer === e.pointerId) drag.current.track(e);
    },
    onPointerUp(e: PointerEvent) {
      if (drag.current?.pointer !== e.pointerId) return;
      drag.current.track(e);
      drag.current.finish(false);
    },
    onLostPointerCapture(e: PointerEvent) {
      if (e.target === e.currentTarget && drag.current?.pointer === e.pointerId) drag.current.finish(true);
    },
  };
  return { draft, setDraft, bindings, grid };
}

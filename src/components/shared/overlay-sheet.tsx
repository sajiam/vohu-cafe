"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

export default function OverlaySheet({
  position,
  label,
  className,
  onExit,
  onEnter,
  closeOnDownDragAnywhere = false,
  children,
}: {
  position: "top" | "bottom";
  label: string;
  className: string;
  onExit: () => void;
  onEnter?: () => void;
  closeOnDownDragAnywhere?: boolean;
  children: (close: () => void) => ReactNode;
}) {
  const [closing, setClosing] = useState(false);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const sheet = useRef<HTMLElement>(null);
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    lastY: number;
    lastTime: number;
    velocity: number;
    scrollElement: HTMLElement;
    scrollTop: number;
    maxScroll: number;
    mode: "scroll" | "sheet" | null;
  } | null>(null);
  const momentum = useRef<number | null>(null);
  const direction = position === "top" ? -1 : 1;
  const close = () => setClosing(true);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet.current?.focus({ preventScroll: true });
    return () => {
      if (momentum.current !== null) cancelAnimationFrame(momentum.current);
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className={`overlay-backdrop overlay-backdrop-${position}${closing ? " is-closing" : ""}`}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        ref={sheet}
        className={`overlay-sheet ${className}${closing ? " is-closing" : ""}`}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        data-dragging={dragging}
        style={{ "--sheet-drag": `${drag}px` } as CSSProperties}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.animationName === "sheet-move-out") onExit();
          if (event.animationName === "sheet-move-in") onEnter?.();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            close();
          }
          if (event.key !== "Tab") return;
          const controls = sheet.current?.querySelectorAll<HTMLElement>(
            "button:not([disabled]), input, a[href]",
          );
          if (!controls?.length) return;
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (
            event.shiftKey &&
            (document.activeElement === first || document.activeElement === sheet.current)
          ) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || closing) return;
          if (momentum.current !== null) cancelAnimationFrame(momentum.current);
          momentum.current = null;
          const nestedScroll =
            event.target instanceof Element
              ? event.target.closest<HTMLElement>("[data-sheet-scroll]")
              : null;
          const scrollElement = nestedScroll ?? event.currentTarget;
          gesture.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            lastY: event.clientY,
            lastTime: performance.now(),
            velocity: 0,
            scrollElement,
            scrollTop: scrollElement.scrollTop,
            maxScroll: Math.max(0, scrollElement.scrollHeight - scrollElement.clientHeight),
            mode: nestedScroll && !closeOnDownDragAnywhere ? "scroll" : null,
          };
        }}
        onPointerMove={(event) => {
          const start = gesture.current;
          if (!start || start.id !== event.pointerId) return;
          const moveY = event.clientY - start.y;
          if (
            Math.abs(event.clientX - start.x) > Math.abs(moveY) &&
            Math.abs(event.clientX - start.x) > 8
          ) {
            gesture.current = null;
            return;
          }
          if (Math.abs(moveY) <= 8) return;
          if (!event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.setPointerCapture(event.pointerId);
          if (!start.mode) {
            const towardsClose = moveY * direction > 0;
            const canScroll = direction === 1 ? start.scrollTop > 0 : start.scrollTop < start.maxScroll;
            start.mode = towardsClose && !canScroll ? "sheet" : "scroll";
          }
          if (start.mode === "scroll") {
            start.scrollElement.scrollTop = Math.max(
              0,
              Math.min(start.maxScroll, start.scrollTop - moveY),
            );
            const now = performance.now();
            const elapsed = now - start.lastTime;
            if (elapsed > 0)
              start.velocity = start.velocity * 0.35 - ((event.clientY - start.lastY) / elapsed) * 0.65;
            start.lastY = event.clientY;
            start.lastTime = now;
            return;
          }
          setDragging(true);
          setDrag(Math.max(0, moveY * direction) * direction);
        }}
        onPointerUp={(event) => {
          const start = gesture.current;
          if (!start || start.id !== event.pointerId) return;
          gesture.current = null;
          const moveY = event.clientY - start.y;
          if (start.mode === "scroll") {
            start.scrollElement.scrollTop = Math.max(
              0,
              Math.min(start.maxScroll, start.scrollTop - moveY),
            );
            if (
              start.scrollElement.hasAttribute("data-sheet-momentum") &&
              performance.now() - start.lastTime < 100 &&
              Math.abs(start.velocity) > 0.05
            ) {
              let velocity = start.velocity;
              let previousTime = performance.now();
              const advance = (time: number) => {
                const elapsed = Math.min(time - previousTime, 32);
                previousTime = time;
                velocity *= Math.exp(-elapsed / 240);
                const before = start.scrollElement.scrollTop;
                start.scrollElement.scrollTop = Math.max(
                  0,
                  Math.min(start.maxScroll, before + velocity * elapsed),
                );
                if (Math.abs(velocity) > 0.02 && start.scrollElement.scrollTop !== before)
                  momentum.current = requestAnimationFrame(advance);
                else momentum.current = null;
              };
              momentum.current = requestAnimationFrame(advance);
            }
          }
          const distance = start.mode === "sheet" ? Math.max(0, moveY * direction) : 0;
          if (distance > 50) {
            setDrag(distance * direction);
            close();
          } else setDrag(0);
          setDragging(false);
        }}
        onPointerCancel={() => {
          gesture.current = null;
          setDrag(0);
          setDragging(false);
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        {children(close)}
      </section>
    </div>
  );
}

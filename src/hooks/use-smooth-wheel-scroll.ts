"use client";

import { useEffect, useRef } from "react";

export default function useSmoothWheelScroll(active: boolean) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const target = useRef(0);

  const cancel = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  };

  useEffect(() => {
    if (!active) return;
    const element = scrollRef.current;
    if (!element) return;
    let previousTime = 0;
    const advance = (time: number) => {
      const elapsed = previousTime ? Math.min(time - previousTime, 32) : 16;
      previousTime = time;
      const remaining = target.current - element.scrollTop;
      element.scrollTop += remaining * (1 - Math.exp(-elapsed / 90));
      if (Math.abs(target.current - element.scrollTop) > 0.5)
        frame.current = requestAnimationFrame(advance);
      else {
        element.scrollTop = target.current;
        frame.current = null;
        previousTime = 0;
      }
    };
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      const maxScroll = Math.max(0, element.scrollHeight - element.clientHeight);
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 20
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? element.clientHeight
            : 1;
      if (frame.current === null) target.current = element.scrollTop;
      target.current = Math.max(0, Math.min(maxScroll, target.current + event.deltaY * unit));
      if (frame.current === null) frame.current = requestAnimationFrame(advance);
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element.removeEventListener("wheel", onWheel);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, [active]);

  return { scrollRef, cancel };
}

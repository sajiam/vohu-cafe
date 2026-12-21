"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { formatNumber } from "@/lib/format-number";
import { prefersReducedMotion } from "@/lib/motion";
import { useLayoutEffect, useRef } from "react";

export default function RollingNumber({ value }: { value: number }) {
  const en = useEnglishMenu();
  const element = useRef<HTMLElement>(null);
  const previous = useRef(value);
  const currentText = formatNumber(value, en);

  useLayoutEffect(() => {
    const oldValue = previous.current;
    previous.current = value;
    if (oldValue === value || prefersReducedMotion()) return;

    const oldDigits = Array.from(formatNumber(oldValue, en)).reverse();
    const newDigits = Array.from(element.current?.children ?? []);
    const animations = newDigits.flatMap((digit, index) => {
      const position = newDigits.length - 1 - index;
      if (oldDigits[position] === digit.textContent) return [];
      return [
        digit.animate(
          [
            { transform: `translateY(${value > oldValue ? "100%" : "-100%"})`, opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          {
            duration: 450,
            delay: position * 35,
            easing: "cubic-bezier(.34, 1.4, .64, 1)",
            fill: "backwards",
          },
        ),
      ];
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [value, en]);

  return (
    <strong ref={element} className="favorites-rolling-number" aria-label={currentText}>
      {Array.from(currentText).map((digit, index) => (
        <span key={index} aria-hidden="true">
          {digit}
        </span>
      ))}
    </strong>
  );
}

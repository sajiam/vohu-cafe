"use client";

import Link from "next/link";
import { useLayoutEffect } from "react";

let pendingTransition: { from: DOMRect; overlay: HTMLElement } | null = null;

function prepareTransition(event: React.MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const main = event.currentTarget.closest("main");
  const pill = main?.querySelector<HTMLElement>(".bottom-navigation-pill");
  if (!main || !pill) return;
  pendingTransition?.overlay.remove();
  const from = pill.getBoundingClientRect();
  const bounds = main.getBoundingClientRect();
  const overlay = main.cloneNode(true) as HTMLElement;
  overlay.setAttribute("aria-hidden", "true");
  overlay.inert = true;
  overlay.querySelector<HTMLElement>(".bottom-navigation-pill")?.style.setProperty("visibility", "hidden");
  Object.assign(overlay.style, { position: "fixed", left: `${bounds.left}px`, top: `${bounds.top}px`, width: `${bounds.width}px`, height: `${bounds.height}px`, margin: "0", zIndex: "90", pointerEvents: "none" });
  document.body.append(overlay);
  pendingTransition = { from, overlay };
  // Keep the old page visible until the destination actually mounts.
  window.setTimeout(() => { if (pendingTransition?.overlay === overlay) { overlay.remove(); pendingTransition = null; } }, 5000);
}

export default function BottomNavigation({ active, className }: { active: "menu" | "about"; className: string }) {
  useLayoutEffect(() => {
    const transition = pendingTransition;
    if (!transition) return;
    pendingTransition = null;
    const main = document.querySelector<HTMLElement>(active === "about" ? ".about-screen" : ".menu-screen");
    const pill = main?.querySelector<HTMLElement>(".bottom-navigation-pill");
    if (!main || !pill) { transition.overlay.remove(); return; }
    const nav = pill.closest<HTMLElement>("nav");
    const navContainer = main.querySelector<HTMLElement>(".menu-bottom");
    const to = pill.getBoundingClientRect();
    if (nav) nav.style.zIndex = "110";
    if (navContainer) navContainer.style.zIndex = "110";
    Object.assign(pill.style, {
      right: "auto",
      width: `${transition.from.width}px`,
      height: `${transition.from.height}px`,
      transform: `translate(${transition.from.left - to.left}px, ${transition.from.top - to.top}px)`,
    });
    pill.getBoundingClientRect();
    pill.style.transition = "transform 300ms cubic-bezier(.22, 1, .36, 1), width 300ms cubic-bezier(.22, 1, .36, 1), height 300ms cubic-bezier(.22, 1, .36, 1)";
    transition.overlay.style.animation = "vohu-page-out 300ms ease-in-out both";
    window.requestAnimationFrame(() => {
      pill.style.transform = "translate(0, 0)";
      pill.style.width = `${to.width}px`;
      pill.style.height = `${to.height}px`;
    });
    window.setTimeout(() => {
      transition.overlay.remove();
      pill.style.transition = "";
      pill.style.transform = "";
      pill.style.width = "";
      pill.style.height = "";
      pill.style.right = "";
      if (nav) nav.style.zIndex = "";
      if (navContainer) navContainer.style.zIndex = "";
    }, 300);
  }, [active]);

  return (
    <nav className={className} aria-label="پیمایش اصلی" dir="ltr">
      <Link href="/about" aria-current={active === "about" ? "page" : undefined} onClick={active === "about" ? undefined : prepareTransition}>
        {active === "about" && <span className="bottom-navigation-pill" aria-hidden="true" />}
        <span className="bottom-navigation-label">درباره کافه وُهو</span>
      </Link>
      <Link href="/menu" aria-current={active === "menu" ? "page" : undefined} onClick={active === "menu" ? undefined : prepareTransition}>
        {active === "menu" && <span className="bottom-navigation-pill" aria-hidden="true" />}
        <span className="bottom-navigation-label">{active === "menu" ? "منو کافه" : "منوی کافه"}</span>
      </Link>
    </nav>
  );
}

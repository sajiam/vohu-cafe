"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { motion, prefersReducedMotion } from "@/lib/motion";
import Link from "next/link";
import { useLayoutEffect } from "react";

let pendingTransition: { from: DOMRect; overlay: HTMLElement } | null = null;

function prepareTransition(event: React.MouseEvent<HTMLAnchorElement>) {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    prefersReducedMotion()
  )
    return;
  const main = event.currentTarget.closest("main");
  const pill = main?.querySelector<HTMLElement>(".bottom-navigation-pill");
  if (!main || !pill) return;
  pendingTransition?.overlay.remove();
  const from = pill.getBoundingClientRect();
  const bounds = main.getBoundingClientRect();
  const overlay = main.cloneNode(true) as HTMLElement;
  overlay.setAttribute("aria-hidden", "true");
  overlay.inert = true;
  overlay
    .querySelector<HTMLElement>(".menu-bottom, .about-navigation")
    ?.style.setProperty("visibility", "hidden");
  Object.assign(overlay.style, {
    position: "fixed",
    left: `${bounds.left}px`,
    top: `${bounds.top}px`,
    width: `${bounds.width}px`,
    height: `${bounds.height}px`,
    margin: "0",
    zIndex: "var(--layer-page-transition)",
    pointerEvents: "none",
  });
  document.body.append(overlay);
  pendingTransition = { from, overlay };
  // Keep the old page visible until the destination actually mounts.
  window.setTimeout(() => {
    if (pendingTransition?.overlay === overlay) {
      overlay.remove();
      pendingTransition = null;
    }
  }, 5000);
}

export default function BottomNavigation({
  active,
  name,
  className,
}: {
  active: "menu" | "about";
  name: string;
  className: string;
}) {
  const en = useEnglishMenu();
  useLayoutEffect(() => {
    const transition = pendingTransition;
    if (!transition) return;
    pendingTransition = null;
    const main = document.querySelector<HTMLElement>(
      active === "about" ? ".about-screen" : ".menu-screen",
    );
    const pill = main?.querySelector<HTMLElement>(".bottom-navigation-pill");
    if (!main || !pill) {
      transition.overlay.remove();
      return;
    }
    const nav = pill.closest<HTMLElement>("nav");
    const navContainer = main.querySelector<HTMLElement>(".menu-bottom");
    const to = pill.getBoundingClientRect();
    if (nav) nav.style.zIndex = "var(--layer-moving-navigation)";
    if (navContainer) navContainer.style.zIndex = "var(--layer-moving-navigation)";
    Object.assign(pill.style, {
      right: "auto",
      width: `${transition.from.width}px`,
      height: `${transition.from.height}px`,
      transform: `translate(${transition.from.left - to.left}px, ${transition.from.top - to.top}px)`,
    });
    pill.getBoundingClientRect();
    pill.style.transition =
      "transform var(--duration-navigation) ease, width var(--duration-navigation) ease, height var(--duration-navigation) ease";
    transition.overlay.style.animation = "vohu-page-out var(--duration-navigation) ease both";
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
    }, motion.navigation);
  }, [active]);

  return (
    <nav className={className} aria-label={en ? "Main navigation" : "پیمایش اصلی"} dir="ltr">
      <Link
        href="/about"
        aria-current={active === "about" ? "page" : undefined}
        onClick={active === "about" ? undefined : prepareTransition}
      >
        {active === "about" && <span className="bottom-navigation-pill" aria-hidden="true" />}
        <span className="bottom-navigation-label">{en ? "About Vohu" : "درباره " + name}</span>
      </Link>
      <Link
        href="/menu"
        aria-current={active === "menu" ? "page" : undefined}
        onClick={active === "menu" ? undefined : prepareTransition}
      >
        {active === "menu" && <span className="bottom-navigation-pill" aria-hidden="true" />}
        <span className="bottom-navigation-label">{en ? "Menu" : active === "about" ? "منوی کافه" : "منو کافه"}</span>
      </Link>
    </nav>
  );
}

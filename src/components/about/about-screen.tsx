"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { useRef, type PointerEvent } from "react";
import { useRouter } from "next/navigation";
import Settings from "./settings";
import Image from "next/image";
import BottomNavigation from "@/components/navigation/bottom-navigation";

import { defaultProfile, type Profile } from "@/lib/catalog";

export default function AboutScreen({ profile }: { profile: Profile }) {
  const { name, slogan, address, phone, instagram, hours } = profile;
  const en = useEnglishMenu();
  const router = useRouter();
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    scroll: HTMLElement | null;
    top: number;
    mode?: "scroll" | "close";
  } | null>(null);

  function finish(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;
    const page = event.currentTarget;
    const close = event.type === "pointerup" && start.mode === "close" && event.clientY - start.y > 50;
    if (page.style.translate && document.documentElement.dataset.motion !== "off" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      page.animate([{ translate: page.style.translate }, { translate: close ? "0 100%" : "0 0" }],
        { duration: 180, easing: "ease-out", fill: close ? "forwards" : "none" });
    }
    page.style.translate = "";
    if (close) router.replace("/");
  }

  return (
    <main className="about-screen" aria-label={en ? "About Vohu Café" : "درباره " + name}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0 || event.currentTarget.querySelector(".overlay-backdrop")) return;
        const scroll = (event.target as Element).closest<HTMLElement>(".about-brand");
        gesture.current = {
          id: event.pointerId, x: event.clientX, y: event.clientY,
          scroll, top: scroll?.scrollTop ?? 0,
        };
      }}
      onPointerMove={event => {
        const start = gesture.current;
        if (!start || start.id !== event.pointerId) return;
        const dy = event.clientY - start.y;
        if (!start.mode) {
          const dx = Math.abs(event.clientX - start.x);
          if (Math.max(dx, Math.abs(dy)) <= 8) return;
          if (dx > Math.abs(dy)) {
            gesture.current = null;
            return;
          }
          event.currentTarget.setPointerCapture(event.pointerId);
          start.mode = dy > 0 && start.top <= 0 ? "close" : "scroll";
        }
        if (start.mode === "close") {
          event.currentTarget.style.translate = `0 ${Math.max(0, dy)}px`;
        } else if (start.scroll) {
          start.scroll.scrollTop = start.top - dy;
        }
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onDragStart={event => event.preventDefault()}
    >
      <Image
        src="/figma/about-background.png"
        alt=""
        fill
        preload
        sizes="(max-width: 480px) 100vw, 480px"
        className="about-background"
      />
      <div className="about-shade" aria-hidden="true" />
      <header className="about-brand">
        <h1>{en && name === defaultProfile.name ? "Vohu Café" : name}</h1>
        <p>{en && slogan === defaultProfile.slogan ? "Better moments with good coffee" : slogan}</p>
        {hours && <p>{hours}</p>}
        {address && <p>{address}</p>}
        {phone && <a dir="ltr" href={"tel:" + phone}>{phone}</a>}
        {instagram && <a dir="ltr" href={"https://instagram.com/" + instagram}>@{instagram}</a>}
      </header>
      <Settings />
      <BottomNavigation name={name} active="about" className="about-navigation" />
    </main>
  );
}

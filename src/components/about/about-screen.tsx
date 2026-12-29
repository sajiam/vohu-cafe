"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { Navigation } from "lucide-react";
import { useEffect, useState, useRef, type PointerEvent } from "react";
import { useRouter } from "next/navigation";
import Settings from "./settings";
import Image from "next/image";
import BottomNavigation from "@/components/navigation/bottom-navigation";

import { defaultProfile, type Profile } from "@/lib/catalog";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tehran", weekday: "short", hour: "2-digit", minute: "2-digit",
});

function OpeningHours({ profile, en }: { profile: Profile; en: boolean }) {
  const [now, setNow] = useState("");
  useEffect(() => {
    const update = () => setNow(clock.format(new Date()));
    update();
    const timer = setInterval(update, 15000);
    return () => clearInterval(timer);
  }, []);
  const day = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(now.slice(0, 3));
  const time = now.slice(-5);
  const today = profile.schedule?.[day];
  const yesterday = profile.schedule?.[(day + 6) % 7];
  const overnight = yesterday?.open && yesterday.start >= yesterday.end && time < yesterday.end;
  const open = today ? overnight || (today.open && time >= today.start &&
    (today.end <= today.start || time < today.end)) : time >= "08:00" && time < "23:00";
  const hours = profile.hours || (profile.schedule
    ? today?.open ? <bdi>{today.start} – {today.end}</bdi> : today && (en ? "Closed" : "تعطیل")
    : en ? "Daily from 8 AM to 11 PM" : "همه روزه از ۸ صبح تا ۱۱ شب");

  return <>
    <div className="about-status">
      <dt hidden>{en ? "Status" : "وضعیت"}</dt><dd>
      {now && (!profile.hours || today) && <span data-open={!!open}>
        {open ? (en ? "Open now" : "الان بازیم") : (en ? "Closed now" : "الان بسته‌ایم")}
      </span>}</dd>
    </div>
    <div>
      <dt>{profile.schedule && !profile.hours ? (en ? "Today’s hours" : "ساعت کاری امروز") : (en ? "Opening hours" : "ساعت کاری")}</dt>
      <dd>{hours}</dd>
    </div>
  </>;
}

export default function AboutScreen({ profile }: { profile: Profile }) {
  const { name, slogan, address, phone, instagram } = profile;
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
        <dl className="about-details">
          <OpeningHours profile={profile} en={en} />
          {address && <div><dt>{en ? "Address" : "آدرس کافه"}</dt><dd dir="auto">{address}</dd></div>}
          {phone && <div><dt>{en ? "Phone" : "شماره تماس"}</dt>
            <dd><a dir="ltr" href={"tel:" + phone.replace(/[^+0-9]/g, "")}>{phone}</a></dd>
          </div>}
          {instagram && <div><dt>{en ? "Instagram" : "اینستاگرام"}</dt>
            <dd><a dir="ltr" href={"https://instagram.com/" + instagram}>@{instagram}</a></dd>
          </div>}
        </dl>
        {address && <a className="about-map" href={"https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(address)}>
          <span><Navigation size={16} />{en ? "Directions" : "مسیریابی"}</span>
        </a>}
      </header>
      <Settings />
      <BottomNavigation name={name} active="about" className="about-navigation" />
    </main>
  );
}

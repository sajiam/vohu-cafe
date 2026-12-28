"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import Settings from "./settings";
import Image from "next/image";
import BottomNavigation from "@/components/navigation/bottom-navigation";

import { defaultProfile, type Profile } from "@/lib/catalog";

export default function AboutScreen({ profile }: { profile: Profile }) {
  const { name, slogan, address, phone, instagram, hours } = profile;
  const en = useEnglishMenu();
  return (
    <main className="about-screen" aria-label={en ? "About Vohu Café" : "درباره " + name}>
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

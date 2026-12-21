"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import Settings from "./settings";
import Image from "next/image";
import BottomNavigation from "@/components/navigation/bottom-navigation";

export default function AboutScreen() {
  const en = useEnglishMenu();
  return (
    <main className="about-screen" aria-label={en ? "About Vohu Café" : "درباره کافه وُهو"}>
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
        <h1>{en ? "Vohu Café" : "کافه وُهو"}</h1>
        <p>{en ? "Better moments with good coffee" : "لحظات بهتر، با قهوه خوب"}</p>
      </header>
      <Settings />
      <BottomNavigation active="about" className="about-navigation" />
    </main>
  );
}

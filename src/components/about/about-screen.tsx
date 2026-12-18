import Image from "next/image";
import BottomNavigation from "@/components/navigation/bottom-navigation";

export default function AboutScreen() {
  return (
    <main className="about-screen" aria-label="درباره کافه وُهو">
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
        <h1>کافه وُهو</h1>
        <p>لحظات بهتر، با قهوه خوب</p>
      </header>
      <BottomNavigation active="about" className="about-navigation" />
    </main>
  );
}

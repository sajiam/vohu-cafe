"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
export default function Loading() {
  const en = useEnglishMenu();
  return (
    <main className="loading-screen startup-loading-screen" aria-label={en ? "Vohu Café" : "کافه وُهو"}>
      <header className="loading-brand">
        <h1><span lang="fa">کافه وُهو</span><span lang="en">Vohu Café</span></h1>
        <p><span lang="fa">لحظات بهتر، با قهوه خوب</span><span lang="en">Better moments with good coffee</span></p>
      </header>
      <div className="loading-status" role="status" aria-live="polite" aria-atomic="true">
        <div className="loading-track" aria-hidden="true"><span className="loading-segment" /></div>
        <p><span lang="fa">در حال دم‌آوری تجربه‌ای متفاوت…</span><span lang="en">Brewing your coffee experience…</span></p>
      </div>
    </main>
  );
}

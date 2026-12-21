"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
export default function ConnectionScreen({ retry }: { retry: () => void }) {
  const en = useEnglishMenu();
  return (
    <main className="loading-screen connection-error-screen" aria-label={en ? "Vohu Café" : "کافه وُهو"}>
      <header className="loading-brand">
        <h1>{en ? "Vohu Café" : "کافه وُهو"}</h1>
        <p>{en ? "Better moments with good coffee" : "لحظات بهتر، با قهوه خوب"}</p>
      </header>
      <section className="connection-error-content" aria-labelledby="connection-title">
        <h2 id="connection-title">{en ? "No internet connection" : "اتصال به اینترنت برقرار نیست"}</h2>
        <p>
          {en ? "Check your internet connection" : "برای دیدن منو، اتصال اینترنت را بررسی کنید"}
          <br />{en ? "and try again to view the menu." : "و دوباره تلاش کنید."}
        </p>
        <button type="button" onClick={retry}>
          {en ? "Try again" : "تلاش دوباره"}
        </button>
        <span className="sr-only" role="status">
          {en ? "Offline" : "اتصال برقرار نیست"}
        </span>
      </section>
    </main>
  );
}

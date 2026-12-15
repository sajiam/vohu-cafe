"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { checkConnection } from "../lib/check-connection";
import MenuSkeleton from "./menu-skeleton";

export default function ConnectionScreen({ onConnected }: { onConnected?: () => void }) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const pending = useRef<AbortController | null>(null);

  async function retry() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setChecking(true);
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    const minimumDuration = new Promise<void>(resolve => window.setTimeout(resolve, 800));
    let connected = false;
    try {
      [connected] = await Promise.all([checkConnection(controller.signal).catch(() => false), minimumDuration]);
      if (connected) {
        if (onConnected) onConnected();
        else router.replace("/");
      }
    } catch {
      // Keep the error screen visible so the user can try again.
    } finally {
      window.clearTimeout(timeout);
      pending.current = null;
      if (!connected) setChecking(false);
    }
  }

  if (checking) return <MenuSkeleton />;

  return (
    <main className="loading-screen connection-error-screen" aria-label="کافه وُهو">
      <header className="loading-brand">
        <h1>کافه وُهو</h1>
        <p>لحظات بهتر، با قهوه خوب</p>
      </header>
      <section className="connection-error-content" aria-labelledby="connection-title">
        <h2 id="connection-title">اتصال به اینترنت برقرار نیست</h2>
        <p>برای دیدن منو، اتصال اینترنت را بررسی کنید<br />و دوباره تلاش کنید.</p>
        <button type="button" onClick={retry} disabled={checking} aria-busy={checking}>
          {checking ? "در حال بررسی اتصال…" : "تلاش دوباره"}
        </button>
        <span className="sr-only" role="status">{checking ? "در حال بررسی اتصال" : "اتصال برقرار نیست"}</span>
      </section>
    </main>
  );
}

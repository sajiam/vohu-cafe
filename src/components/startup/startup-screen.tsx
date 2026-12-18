"use client";

import { useEffect, useState } from "react";
import { preload } from "react-dom";
import { usePathname } from "next/navigation";
import { banners } from "@/lib/banners";
import Loading from "@/app/loading";
import ConnectionScreen from "@/components/startup/connection-screen";
import MenuSkeleton from "@/components/startup/menu-skeleton";
import { registerMenuCache, startConnectionCheck, type StartupStatus } from "@/lib/check-connection";

function scheduleCache() {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(registerMenuCache, { timeout: 1000 });
    return () => cancelIdleCallback(id);
  }
  const timer = setTimeout(registerMenuCache, 0);
  return () => clearTimeout(timer);
}

export default function StartupScreen({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Discover menu assets in the initial HTML while the splash is still visible.
  if (pathname === "/" || pathname === "/menu") {
    preload(banners[0].image, { as: "image", fetchPriority: "low" });
  }

  const [status, setStatus] = useState<StartupStatus>("loading");
  const [run, setRun] = useState(0);

  useEffect(() => startConnectionCheck(setStatus, run > 0), [run]);

  useEffect(() => {
    if (status !== "ready") return;
    // Give the menu its first paint before starting the offline download.
    const frame = requestAnimationFrame(() => {
      cancelIdle = scheduleCache();
    });
    let cancelIdle: (() => void) | undefined;
    window.addEventListener("online", registerMenuCache);
    return () => {
      cancelAnimationFrame(frame);
      cancelIdle?.();
      window.removeEventListener("online", registerMenuCache);
    };
  }, [status]);

  if (status === "loading") return <Loading />;
  if (status === "skeleton") return <MenuSkeleton />;
  if (status === "error")
    return (
      <ConnectionScreen
        retry={() => {
          setStatus("skeleton");
          setRun((value) => value + 1);
        }}
      />
    );
  return children;
}

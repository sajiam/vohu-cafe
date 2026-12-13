"use client";

import { useEffect, useState } from "react";
import Loading from "../app/loading";
import ConnectionScreen from "./connection-screen";
import { checkConnection } from "../lib/check-connection";

const MINIMUM_STARTUP_DURATION_MS = 800;
const CONNECTION_TIMEOUT_MS = 8000;

export default function StartupScreen({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "development") return children;
  return <StartupCheck>{children}</StartupCheck>;
}

function StartupCheck({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");

  useEffect(() => {
    let active = true;
    let minimumTimer: number;
    const controller = new AbortController();
    const connectionTimer = window.setTimeout(() => controller.abort(), CONNECTION_TIMEOUT_MS);
    const minimumDuration = new Promise<void>(resolve => {
      minimumTimer = window.setTimeout(resolve, MINIMUM_STARTUP_DURATION_MS);
    });

    async function start() {
      const [connected] = await Promise.all([
        checkConnection(controller.signal).catch(() => false),
        minimumDuration,
      ]);
      if (active) setStatus(connected ? "ready" : "error");
    }

    void start();
    return () => {
      active = false;
      window.clearTimeout(minimumTimer);
      window.clearTimeout(connectionTimer);
      controller.abort();
    };
  }, []);

  if (status === "loading") return <Loading />;
  if (status === "error") return <ConnectionScreen onConnected={() => setStatus("ready")} />;
  return children;
}

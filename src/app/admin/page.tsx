"use client";

import { useEffect, useState } from "react";
import type { Catalog } from "@/lib/catalog";
import { rememberDashboard } from "@/components/shared/dashboard-access";
import { Dashboard } from "./dashboard";
import { Login } from "./login";

const messages: Record<number, string> = {
  401: "رمز اشتباه است.",
  429: "تعداد تلاش‌ها زیاد است. پنج دقیقه دیگر امتحان کنید.",
  503: "رمز مدیریت روی سرور تنظیم نشده است.",
};

export default function Admin() {
  const [data, setData] = useState<Catalog | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [pin, setPin] = useState("");
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (response.ok) {
          setData(await response.json());
          rememberDashboard();
        } else if (response.status !== 401) setError("خطای سرور");
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("ارتباط برقرار نشد");
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    const timer = setTimeout(() => {
      setPin("");
      setSignedIn(false);
    }, 650);
    return () => clearTimeout(timer);
  }, [signedIn]);

  async function authenticate(action: "login" | "logout") {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin", {
        method: "POST",
        headers: { "x-vohu-admin": "1", "Content-Type": "application/json" },
        body: JSON.stringify(action === "login" ? { action, password: pin } : { action }),
      });
      if (action === "logout" && (response.ok || response.status === 401)) {
        setData(null);
      } else if (response.ok) {
        setData(await response.json());
        rememberDashboard();
        setSignedIn(true);
      } else {
        setPin("");
        setError(messages[response.status] || "درخواست انجام نشد");
      }
    } catch {
      setPin("");
      setError("ارتباط برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  if (!data || signedIn) {
    return (
      <Login
        pin={pin}
        busy={busy}
        error={error}
        signedIn={signedIn}
        onChange={(value) => {
          setError("");
          setPin(value);
        }}
        onSubmit={() => void authenticate("login")}
      />
    );
  }

  return (
    <main className="admin" dir="rtl" lang="fa">
      <Dashboard data={data} busy={busy} error={error} logout={() => void authenticate("logout")} />
    </main>
  );
}

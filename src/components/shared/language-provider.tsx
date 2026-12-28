"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useEffect, type ReactNode } from "react";
import { LanguageContext, ListViewContext, useLanguagePreference, useListPreference } from "@/hooks/use-menu-language";

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const en = useLanguagePreference();
  const list = useListPreference();
  const path = usePathname();
  useLayoutEffect(() => {
    const root = document.documentElement;
    // The pre-paint script may have already restored English during hydration.
    if ((root.dataset.language === "en") !== en) return;
    root.lang = en ? "en" : "fa";
    root.dir = en ? "ltr" : "rtl";
  }, [en]);

  useEffect(() => {
    const title = path === "/admin" ? "مدیریت کافه وُهو" : path === "/about"
      ? (en ? "About Vohu Café" : "دربارهٔ کافه وُهو")
      : (en ? "Vohu Café Menu" : "منوی کافه وُهو");
    // Route metadata may stream in after the navigation has committed.
    const syncTitle = () => {
      if (document.title !== title) document.title = title;
    };
    syncTitle();
    const observer = new MutationObserver(syncTitle);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [en, path]);
  return (
    <LanguageContext.Provider value={en}>
      <ListViewContext.Provider value={list}>{children}</ListViewContext.Provider>
    </LanguageContext.Provider>
  );
}

"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

export const LanguageContext = createContext(false);
export const ListViewContext = createContext(false);

export function useEnglishMenu() {
  return useContext(LanguageContext);
}

function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributeFilter: ["data-language", "data-view"] });
  return () => observer.disconnect();
}

export function useLanguagePreference() {
  return useSyncExternalStore(subscribe, () => document.documentElement.dataset.language === "en", () => false);
}


export function useListPreference() {
  return useSyncExternalStore(subscribe, () => document.documentElement.dataset.view === "list", () => false);
}

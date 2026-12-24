import type { MouseEvent } from "react";

export function savePreference(key: string, value: string) {
  document.documentElement.dataset[key] = value;
  try {
    localStorage.setItem("vohu-" + key, value);
  } catch {
    // Keep this session usable without browser storage.
  }
}

let activeReveal: ViewTransition | undefined;

export function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
  const root = document.documentElement;
  const value = root.dataset.theme === "dark" ? "light" : "dark";
  const button = event.currentTarget;
  const apply = () => {
    button.dataset.animated = "true";
    savePreference("theme", value);
  };
  if (!document.startViewTransition || root.dataset.motion === "off" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    return;
  }

  const rect = button.getBoundingClientRect();
  const x = event.detail ? event.clientX : rect.left + rect.width / 2;
  const y = event.detail ? event.clientY : rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const origin = `${x}px ${y}px`;
  root.style.setProperty("--theme-origin", origin);
  root.style.setProperty("--theme-radius", `${Math.ceil(radius)}px`);
  root.classList.add("theme-reveal");
  const transition = activeReveal = document.startViewTransition(apply);
  transition.finished.then(() => {
    if (activeReveal !== transition) return;
    activeReveal = undefined;
    root.classList.remove("theme-reveal");
    root.style.removeProperty("--theme-origin");
    root.style.removeProperty("--theme-radius");
  });
}

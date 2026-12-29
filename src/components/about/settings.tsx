"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { hasVisitedDashboard, rememberDashboard } from "@/components/shared/dashboard-access";
import { savePreference, toggleTheme } from "@/components/shared/preferences";
import OverlaySheet from "@/components/shared/overlay-sheet";

type InstallPrompt = Event & { prompt: () => Promise<{ outcome: string }> };

function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true });
  return () => observer.disconnect();
}

function Icon({ name }: { name: string }) {
  return <span aria-hidden="true" className="settings-icon" style={{ maskImage: `url(/figma/settings-${name}.svg)` }} />;
}

const choices = (en: boolean) => en ? ([
  ["Appearance", "theme", "light", "dark", "Light", "Dark", "sun", "moon"],
  ["Menu layout", "view", "grid", "list", "Grid", "List", "grid", "list"],
  ["Language", "language", "fa", "en", "Persian", "English", "FA", "EN"],
] as const) : [
  ["حالت نمایش", "theme", "light", "dark", "روشن", "تاریک", "sun", "moon"],
  ["نمایش آیتم‌ها", "view", "grid", "list", "شبکه‌ای", "فهرستی", "grid", "list"],
  ["زبان منو", "language", "fa", "en", "فارسی", "انگلیسی", "FA", "EN"],
] as const;

function revealNotice(node: HTMLParagraphElement | null) {
  node?.scrollIntoView({ block: "nearest" });
}

function SettingsPanel({ close }: { close: () => void }) {
  const en = useEnglishMenu();
  const [dashboard, setDashboard] = useState(hasVisitedDashboard);
  useEffect(() => {
    if (dashboard) return;
    const controller = new AbortController();
    const sync = () => setDashboard(hasVisitedDashboard());
    window.addEventListener("storage", sync);
    // Pick up sessions created before the shortcut was introduced.
    fetch("/api/admin", { method: "HEAD", cache: "no-store", signal: controller.signal })
      .then(response => {
        if (response.ok) {
          rememberDashboard();
          setDashboard(true);
        }
      })
      .catch(() => {});
    return () => {
      controller.abort();
      window.removeEventListener("storage", sync);
    };
  }, [dashboard]);
  const [notice, setNotice] = useState<"installed" | "help">();
  const root = document.documentElement;
  const theme = useSyncExternalStore(subscribe, () => root.dataset.theme);
  const language = useSyncExternalStore(subscribe, () => root.dataset.language ?? "fa");
  const view = useSyncExternalStore(subscribe, () => root.dataset.view ?? "grid");
  const motion = useSyncExternalStore(subscribe, () => root.dataset.motion ?? "on");
  const values = { theme, language, view };
  async function install() {
    if (matchMedia("(display-mode: standalone)").matches) {
      setNotice("installed");
      return;
    }
    const host = window as Window & { vohuInstall?: InstallPrompt };
    const prompt = host.vohuInstall;
    if (prompt) {
      delete host.vohuInstall;
      try {
        await prompt.prompt();
        return;
      } catch {
        // Fall back to the browser's own install menu.
      }
    }
    setNotice("help");
  }

  return <>
    <header>
      <button aria-label={en ? "Close settings" : "بستن تنظیمات"} onClick={close}><Icon name="close" /></button>
      <h2>{en ? "Settings" : "تنظیمات"}</h2>
    </header>
    <div className="settings-scroll" data-sheet-scroll data-sheet-momentum>
      <div className="settings-group">
        {dashboard && (
          <Link className="settings-row dashboard-entry" href="/admin" prefetch={false}>
            {en ? "Open dashboard" : "ورود به داشبورد"}
            <ChevronLeft size={24} aria-hidden />
          </Link>
        )}
        {choices(en).map(([title, key, first, second, , secondLabel, firstIcon, secondIcon]) => (
          <div className="settings-row" key={key}>
            {title}
            <button type="button" className="settings-options" data-setting={key}
              aria-label={title + " — " + secondLabel}
              aria-pressed={values[key] === second}
              onClick={(event) => {
                const next = values[key] === second ? first : second;
                if (key === "theme") toggleTheme(event);
                else savePreference(key, next);
              }}>
              <span aria-hidden="true">{key === "language" ? firstIcon : <Icon name={firstIcon} />}</span>
              <span aria-hidden="true">{key === "language" ? secondIcon : <Icon name={secondIcon} />}</span>
            </button>
          </div>
        ))}
        <div className="settings-row">
          {en ? "Animations" : "انیمیشن‌ها"}
          <button className="settings-switch" role="switch" aria-label={en ? "Animations" : "نمایش انیمیشن‌ها"}
            aria-checked={motion !== "off"} onClick={() => savePreference("motion", motion === "off" ? "on" : "off")} />
        </div>
        <div className="settings-row">
          {en ? "Install web app" : "نصب نسخه وب اپ"}
          <button aria-label={en ? "Install web app" : "نصب نسخه وب‌اپ"} onClick={install}><Icon name="download" /></button>
        </div>
      </div>
      {notice && <p role="status" ref={revealNotice}>{notice === "installed"
        ? (en ? "The web app is already running." : "وب‌اپ در حال اجراست.")
        : (en ? "Open your browser menu or Share, then choose Add to Home Screen or Install app." : "از منوی مرورگر یا اشتراک‌گذاری، «افزودن به صفحه اصلی» (Add to Home Screen) یا «نصب برنامه» را انتخاب کنید.")}</p>}
    </div>
  </>;
}

export default function Settings() {
  const en = useEnglishMenu();
  const [open, setOpen] = useState(false);
  return <>
    <button className="menu-favorites about-settings" aria-label={en ? "Settings" : "تنظیمات"} aria-haspopup="dialog"
      aria-expanded={open} onClick={() => setOpen(true)}><Icon name="gear" /></button>
    {open && <OverlaySheet closeOnDownDragAnywhere position="bottom" label={en ? "Settings" : "تنظیمات"} className="settings-sheet"
      onExit={() => setOpen(false)}>
      {close => <SettingsPanel close={close} />}
    </OverlaySheet>}
  </>;
}

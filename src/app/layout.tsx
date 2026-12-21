import LanguageProvider from "@/components/shared/language-provider";
import type { Metadata, Viewport } from "next";
import StartupScreen from "@/components/startup/startup-screen";
import Snowfall from "@/components/snowfall";
import "./globals.css";

const christmasSnowEnabled = true;

export const metadata: Metadata = {
  title: "کافه وُهو",
  description: "منوی فارسی کافه وُهو",
  applicationName: "کافه وُهو",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "any" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Resolve the palette before the splash screen paints, including on offline visits.
const themeScript = `
  (() => {
    const system = matchMedia('(prefers-color-scheme: dark)');
    const root = document.documentElement;
    for (const key of ["language", "view", "motion"]) {
      try {
        const value = localStorage.getItem("vohu-" + key);
        if (value) root.dataset[key] = value;
      } catch {}
    }
    if (root.dataset.language === "en") { root.lang = "en"; root.dir = "ltr"; }
    window.addEventListener("storage", event => {
      if (event.key === "vohu-language" || event.key === null) root.dataset.language = event.newValue === "en" ? "en" : "fa";
    });
    window.addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      window.vohuInstall = event;
    });
    window.addEventListener("appinstalled", () => { delete window.vohuInstall; });
    const color = document.createElement('meta');
    color.name = 'theme-color';
    document.head.append(color);
    const status = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    function syncStatusBar() {
      const dark = root.dataset.theme === 'dark';
      color.content = dark ? '#000000' : '#ffffff';
      if (status) status.content = dark ? 'black' : 'default';
    }
    function sync() {
      let saved;
      try { saved = localStorage.getItem('vohu-theme'); } catch {}
      const theme = saved === 'light' || saved === 'dark' ? saved : system.matches ? 'dark' : 'light';
      root.dataset.theme = theme;
    }
    sync();
    syncStatusBar();
    new MutationObserver(syncStatusBar).observe(root, { attributeFilter: ['data-theme'] });
    system.addEventListener('change', sync);
    window.addEventListener('storage', event => {
      if (event.key === 'vohu-theme' || event.key === null) sync();
    });
  })();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <script id="vohu-theme" dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preload" href="/fonts/Vazirmatn.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Almarai-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Almarai-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <LanguageProvider>
          <StartupScreen>
            {children}
            {christmasSnowEnabled && <Snowfall />}
          </StartupScreen>
        </LanguageProvider>
      </body>
    </html>
  );
}

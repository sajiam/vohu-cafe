import type { Metadata, Viewport } from "next";
import StartupScreen from "@/components/startup/startup-screen";
import "./globals.css";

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
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preload" href="/fonts/Vazirmatn.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Almarai-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Almarai-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body><StartupScreen>{children}</StartupScreen></body>
    </html>
  );
}

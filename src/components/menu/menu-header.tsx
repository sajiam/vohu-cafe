import { useState } from "react";
import { useEnglishMenu } from "@/hooks/use-menu-language";
import CategoryBar, { type CategoryBarProps } from "@/components/menu/category-bar";
import { toggleTheme } from "@/components/shared/preferences";

export default function MenuHeader({ name, ...props }: CategoryBarProps & { name: string }) {
  const en = useEnglishMenu();
  const [snowEnabled, setSnowEnabled] = useState(true);
  return (
    <div className="menu-top">
      <header className="menu-header">
        <h1>{en && name === "کافه وُهو" ? "Vohu Café" : name}</h1>
        <button
          type="button"
          className="snow-toggle"
          aria-label={en ? "Snowfall" : "بارش برف"}
          aria-pressed={snowEnabled}
          onClick={() => setSnowEnabled(enabled => !enabled)}
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="-12 -12 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            {[0, 60, 120].map(angle => (
              <path key={angle} transform={`rotate(${angle})`} d="M0-11V11 M-3-8L0-5L3-8 M-3 8L0 5L3 8" />
            ))}
            {!snowEnabled && <path d="M-9-9L9 9" />}
          </svg>
        </button>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          <span className="sr-only theme-to-dark">{en ? "Switch to dark mode" : "فعال کردن حالت تیره"}</span>
          <span className="sr-only theme-to-light">{en ? "Switch to light mode" : "فعال کردن حالت روشن"}</span>
        </button>
      </header>
      <CategoryBar {...props} />
    </div>
  );
}

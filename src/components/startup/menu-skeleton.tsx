"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
const priceWidths = [62, 55, 65, 60, 58, 66];
const titleWidths = [96, 96, 96, 96, 78, 88];

export default function MenuSkeleton() {
  const en = useEnglishMenu();
  return (
    <main className="menu-skeleton" aria-label={en ? "Loading menu" : "در حال بارگذاری منو"} aria-busy="true">
      <span className="sr-only" role="status">
        {en ? "Loading menu" : "در حال بارگذاری منو"}
      </span>
      <div className="menu-skeleton-header">
        <span className="menu-skeleton-brand" />
      </div>
      <div className="menu-skeleton-categories" aria-hidden="true">
        {[67, 104, 104, 104].map((width, index) => (
          <span key={index} style={{ width }} />
        ))}
      </div>
      <div className="menu-skeleton-banner" aria-hidden="true" />
      <div className="menu-skeleton-grid" aria-hidden="true">
        {priceWidths.map((width, index) => (
          <div className="menu-skeleton-card" key={index}>
            <div className="menu-skeleton-photo" />
            <div className="menu-skeleton-title">
              <span
                className={index > 3 ? "is-short" : undefined}
                style={{ width: titleWidths[index] }}
              />
            </div>
            <div className="menu-skeleton-card-bottom">
              <span className="menu-skeleton-action" />
              <span className="menu-skeleton-price" style={{ width }} />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

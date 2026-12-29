"use client";

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { englishName } from "@/lib/search";
import Image from "next/image";
import { useBannerCarousel } from "@/hooks/use-banner-carousel";
import type { Banner } from "@/lib/catalog";

export default function BannerCarousel({ banners, onOpenProduct }: { banners: Banner[]; onOpenProduct: (id: string) => void }) {
  const en = useEnglishMenu();
  const {
    positions,
    active,
    offset,
    dragging,
    animating,
    opening,
    slides,
    preview,
    handlers,
    transformFor,
    openBanner,
    change,
  } = useBannerCarousel(onOpenProduct, banners.length);
  return (
    <section
      className={`banner-carousel banner-row${opening ? " is-opening" : ""}${dragging || animating ? " is-floating" : ""}`}
      aria-label={en ? "Café highlights" : "پیشنهادهای کافه"}
      aria-roledescription={en ? "carousel" : "اسلایدر"}
      dir="ltr"
      {...handlers}
    >
      <div
        className={`banner-row-track${dragging ? " is-dragging" : ""}`}
        data-slot={positions.indexOf(active)}
        style={{ "--slot": positions.indexOf(active), "--banner-drag": `${offset * 0.35}px` } as React.CSSProperties}
      >
        {positions.map((index) => {
          const banner = banners[index];
          const isPreview = preview === index;
          return (
            <button
              ref={(element) => {
                slides.current[index] = element;
              }}
              key={banner.id}
              type="button"
              className={`banner-slide banner-slide-${index + 1}${active === index ? " is-current" : ""}${isPreview ? " is-preview" : ""}`}
              style={transformFor(index)}
              tabIndex={active === index ? 0 : -1}
              aria-hidden={active !== index}
              aria-label={en ? `Details for ${englishName(banner.id, banner.name)}` : `جزئیات ${banner.name}`}
              onClick={() => openBanner(banner.destination ?? banner.id)}
            >
              <Image
                className="banner-slide-image"
                src={banner.image}
                alt=""
                fill
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "low"}
                draggable={false}
                unoptimized
              />
              <span>{en ? englishName(banner.id, banner.name) : banner.name}</span>
            </button>
          );
        })}
      </div>
      <div className="banner-carousel-dots" aria-label={en ? "Choose a slide" : "انتخاب بنر"}>
        {positions.map((index) => (
          <button
            key={index}
            type="button"
            aria-label={en ? `Show ${englishName(banners[index].id, banners[index].name)}` : `نمایش بنر ${banners[index].name}`}
            aria-pressed={active === index}
            onClick={() =>
              void change(index, -Math.sign(positions.indexOf(index) - positions.indexOf(active)))
            }
          >
            <i />
          </button>
        ))}
      </div>
    </section>
  );
}

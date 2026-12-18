"use client";

import Image from "next/image";
import { positions, useBannerCarousel } from "@/hooks/use-banner-carousel";
import { banners } from "@/lib/banners";

export default function BannerCarousel({ onOpenProduct }: { onOpenProduct: (id: string) => void }) {
  const {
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
  } = useBannerCarousel(onOpenProduct);
  return (
    <section
      className={`banner-carousel banner-row${opening ? " is-opening" : ""}${dragging || animating ? " is-floating" : ""}`}
      aria-label="پیشنهادهای کافه"
      aria-roledescription="اسلایدر"
      dir="ltr"
      {...handlers}
    >
      <div
        className={`banner-row-track${dragging ? " is-dragging" : ""}`}
        data-slot={positions.indexOf(active)}
        style={{ "--banner-drag": `${offset * 0.35}px` } as React.CSSProperties}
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
              aria-label={`جزئیات ${banner.name}`}
              onClick={() => openBanner(banner.id)}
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
              <span>{banner.name}</span>
            </button>
          );
        })}
      </div>
      <div className="banner-carousel-dots" aria-label="انتخاب بنر">
        {positions.map((index) => (
          <button
            key={index}
            type="button"
            aria-label={`نمایش بنر ${banners[index].name}`}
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

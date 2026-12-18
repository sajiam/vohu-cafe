import Image from "next/image";
import type { RefObject } from "react";
import { categories } from "@/lib/menu-products";

export type CategoryBarProps = {
  category: string;
  setCategory: (category: string) => void;
  categoryButtons: RefObject<(HTMLButtonElement | null)[]>;
  onSearch: () => void;
};
export default function CategoryBar({
  category,
  setCategory,
  categoryButtons,
  onSearch,
}: CategoryBarProps) {
  return (
    <nav className="menu-categories" aria-label="دسته‌بندی منو">
      <button type="button" onClick={onSearch} className="menu-search" aria-label="جست‌وجو در منو">
        <span className="menu-search-icon" aria-hidden="true">
          <Image src="/figma/category-search.svg" alt="" width={19} height={19} unoptimized />
        </span>
      </button>
      {categories.map((item, index) => (
        <button
          key={item}
          ref={(element) => {
            categoryButtons.current[index] = element;
          }}
          type="button"
          onClick={() => setCategory(item)}
          aria-current={category === item ? "page" : undefined}
          className={`menu-category${category === item ? " is-active" : ""}`}
        >
          <span className="menu-category-fill" aria-hidden="true" />
          <span className="menu-category-label">{item}</span>
        </button>
      ))}
    </nav>
  );
}

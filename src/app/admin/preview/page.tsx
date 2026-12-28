"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { defaultProfile } from "@/lib/catalog";
import { products } from "@/lib/menu-products";
import { banners } from "@/lib/banners";
import { Dashboard } from "../dashboard";

const featured = ["frappe-0", "croissant"];
const sample = {
  revision: 0,
  profile: { ...defaultProfile, instagram: "vohu.cafe", phone: "0911 132 9900", address: "رشت، بلوار گیلان، خیابان ۱۷۶" },
  banners,
  categories: ["قهوه", "نوشیدنی", "دسر و کیک", "غذا"],
  products: products.map(product => ({
    ...product,
    category: product.category === "کیک و دسر" ? "دسر و کیک" : product.category,
    ...(product.id === "croissant" && { name: "کروسان شکلاتی", price: 290000 }),
    available: !["cookie", "latte", "pizza", "lemonade"].includes(product.id),
  })).sort((a, b) => Number(featured.includes(b.id)) - Number(featured.includes(a.id))),
};

const week = [70, 93, 61, 108, 81, 99, 128].map((views, index) => ({
  day: `2026-01-0${index + 3}`, views,
}));

export default function Preview() {
  return <Suspense><PreviewContent /></Suspense>;
}

function PreviewContent() {
  const tab = useSearchParams().get("tab");
  const panel = ["items", "categories", "banners"].indexOf(tab ?? "");
  return (
    <main className="admin" dir="rtl" lang="fa">
      <Dashboard data={sample} sampleWeek={week} initialSection={tab === "settings" ? 3 : tab === "cafe" ? 2 : panel >= 0 ? 1 : 0}
        initialTab={Math.max(0, panel)} />
    </main>
  );
}

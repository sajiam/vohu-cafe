import AboutScreen from "@/components/about/about-screen";

import { readCatalog } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "دربارهٔ کافه وُهو",
  description: "دربارهٔ کافه وُهو و دسترسی به منوی کافه.",
};

export default async function AboutPage() {
  return <AboutScreen profile={(await readCatalog()).profile} />;
}

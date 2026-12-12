import ConnectionScreen from "../components/connection-screen";
import AboutScreen from "../components/about-screen";
import MenuPage from "../components/menu-page";

export default async function Page({ searchParams }: {
  searchParams: Promise<{ frame?: string }>;
}) {
  const { frame } = await searchParams;
  if (frame === "about") return <AboutScreen />;
  if (frame === "connection-error") return <ConnectionScreen />;
  return <MenuPage />;
}

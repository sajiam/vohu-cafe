import { useEnglishMenu } from "@/hooks/use-menu-language";
import CategoryBar, { type CategoryBarProps } from "@/components/menu/category-bar";
import { toggleTheme } from "@/components/shared/preferences";

export default function MenuHeader({ name, ...props }: CategoryBarProps & { name: string }) {
  const en = useEnglishMenu();
  return (
    <div className="menu-top">
      <header className="menu-header">
        <h1>{en && name === "کافه وُهو" ? "Vohu Café" : name}</h1>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          <span className="sr-only theme-to-dark">{en ? "Switch to dark mode" : "فعال کردن حالت تیره"}</span>
          <span className="sr-only theme-to-light">{en ? "Switch to light mode" : "فعال کردن حالت روشن"}</span>
        </button>
      </header>
      <CategoryBar {...props} />
    </div>
  );
}

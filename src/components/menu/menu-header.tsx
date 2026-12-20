import CategoryBar, { type CategoryBarProps } from "@/components/menu/category-bar";

function toggleTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(root).getPropertyValue("--canvas").trim();
  try {
    localStorage.setItem("vohu-theme", theme);
  } catch {
    // The toggle still works when storage is disabled.
  }
}

export default function MenuHeader(props: CategoryBarProps) {
  return (
    <div className="menu-top">
      <header className="menu-header">
        <h1>کافه وُهو</h1>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          <span className="sr-only theme-to-dark">فعال کردن حالت تیره</span>
          <span className="sr-only theme-to-light">فعال کردن حالت روشن</span>
        </button>
      </header>
      <CategoryBar {...props} />
    </div>
  );
}

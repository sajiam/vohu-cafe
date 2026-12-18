import CategoryBar, { type CategoryBarProps } from "@/components/menu/category-bar";

export default function MenuHeader(props: CategoryBarProps) {
  return (
    <div className="menu-top">
      <header className="menu-header">
        <h1>کافه وُهو</h1>
      </header>
      <CategoryBar {...props} />
    </div>
  );
}

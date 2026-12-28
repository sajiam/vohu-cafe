import { useState } from "react";
import { normalizeSearch } from "@/lib/search";
import { Icon, type Item } from "./item-form";
import { useReorder } from "./use-reorder";
import "./category-browser.css";

type Props = {
  products: Item[];
  categories: string[];
  showItems: (name: string) => void;
  update: (next: string[], message: string, rename?: { from: string; to: string }) => void;
};

const fa = (n: number) => n.toLocaleString("fa-IR");
function openDialog(node: HTMLDialogElement | null) {
  if (node && !node.open) node.showModal();
}

export function CategoryBrowser({ categories, products, showItems, update }: Props) {
  const [editing, edit] = useState<string>();
  const { draft, setDraft, bindings, grid } = useReorder<string>();
  const count = (name: string) => name ? products.filter(p => p.category === name).length : products.length;
  return <div className="item-browser categories">
    {draft ? <div className="item-tools">
      <button onClick={() => setDraft(undefined)}><Icon name="cancel" />لغو</button>
      <span>بکشید و جابجا کنید</span>
      <button className="save-order" onClick={() => {
        update(draft, "ترتیب دسته‌بندی‌ها ذخیره شد");
        setDraft(undefined);
      }}><Icon name="done" />ذخیره</button>
    </div> : <div className="dash-tools">
      <button onClick={() => edit("")}><Icon name="plus" />افزودن دسته بندی</button>
      <button disabled={categories.length < 2} onClick={() => setDraft(categories)}><Icon name="move" />تغییر ترتیب</button>
    </div>}
    <div className="dash-row"><b>همه</b><small>{fa(products.length)} آیتم</small>{draft && <span>ثابت</span>}</div>
    <div className="category-rows" {...(draft && grid)}>
    {(draft ?? categories).map((name, i) => {
      const label = <><b>{name}</b><small>{fa(count(name))} آیتم</small></>;
      return draft ? <button className="dash-row order-card" key={name} {...bindings(i)} aria-label={`جابجایی ${name}`}>
        {label}<span className="dash-pencil"><Icon name="grip" /></span>
      </button> : <button className="dash-row" key={name} aria-label={`ویرایش ${name}`} onClick={() => edit(name)}>
        {label}<Icon name="category-edit" />
      </button>;
    })}
    </div>
    {editing !== undefined && <CategoryForm original={editing} count={count(editing)} categories={categories}
      update={update} close={() => edit(undefined)} showItems={showItems} />}
  </div>;
}

export function CategoryForm({ original, count, categories, update, close, showItems }: Omit<Props, "products"> & {
  original: string; count: number; close: () => void;
}) {
  const [value, setValue] = useState(original);
  const [deleting, setDeleting] = useState(false);
  const name = value.trim();
  const normalized = normalizeSearch(name);
  const duplicate = ["همه", ...categories].find(c => c !== original && normalizeSearch(c) === normalized);
  const cancel = () => setDeleting(false);
  return <dialog className="dash-modal category-form" ref={openDialog} onCancel={close} aria-labelledby="category-title">
    <form onSubmit={event => {
      event.preventDefault();
      if (!normalized || duplicate) return;
      if (original) {
        update(categories.map(c => c === original ? name : c), "تغییرات ذخیره شد", { from: original, to: name });
      } else {
        update([name, ...categories], `«${name}» اضافه شد`);
      }
      close();
    }}>
      <h2 id="category-title">{original ? "ویرایش" : "افزودن"} دسته‌بندی
        <button type="button" aria-label="بستن" onClick={close}><Icon name="close" /></button>
      </h2>
      <label>
        <span>نام دسته‌بندی <span aria-hidden="true">{fa(value.length)} از ۴۰</span></span>
        <input required maxLength={40} placeholder="مثلاً صبحانه" value={value}
          aria-invalid={!!duplicate} aria-describedby={duplicate ? "category-error" : undefined}
          onChange={event => setValue(event.target.value)} />
        {duplicate && <span id="category-error" role="alert">دسته «{duplicate}» از قبل وجود دارد. نام دیگری وارد کنید.</span>}
      </label>
      <div className="dash-actions">
        <button className="dash-submit" disabled={!!duplicate || (!!value && !normalized)}>
          <Icon name={original ? "check" : "create"} />{original ? "ذخیره تغییرات" : "افزودن دسته‌بندی"}
        </button>
        {original && <button type="button" className="dash-remove" aria-label="حذف دسته" onClick={() => setDeleting(true)}><Icon name="delete" /></button>}
      </div>
    </form>
    {deleting && <dialog className="dash-modal category-delete" ref={openDialog} onCancel={cancel} aria-labelledby="delete-title">
      <h2 id="delete-title">{count ? "دسته‌بندی خالی نیست" : "حذف دسته‌بندی"}
        <button aria-label="بستن" onClick={cancel}><Icon name="close" /></button>
      </h2>
      <div className="dash-warning">
        <strong>{count ? `در دسته «${original}» ${fa(count)} آیتم وجود دارد.` : `دسته «${original}» حذف شود؟`}</strong>
        {count ? "برای حذف این دسته، ابتدا آیتم‌های آن را به دسته دیگری منتقل کنید." : "این دسته خالی است. حذف آن قابل بازگشت نیست."}
      </div>
      {count ? <>
        <button className="dash-submit" onClick={() => showItems(original)}>مشاهده آیتم‌ها</button>
        <button className="category-back" onClick={cancel}>بازگشت</button>
      </> : <div className="dash-actions">
        <button className="category-back" onClick={cancel}>انصراف</button>
        <button className="dash-remove" onClick={() => {
          update(categories.filter(c => c !== original), `«${original}» حذف شد`);
          close();
        }}><Icon name="delete" />حذف دسته</button>
      </div>}
    </dialog>}
  </dialog>;
}

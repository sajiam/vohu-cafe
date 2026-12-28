import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/menu-products";

const sizes: Record<string, number> = {
  search: 17, grid: 18, list: 18, image: 22, coffee: 22, layers: 22,
  add: 22, create: 22, grip: 24, done: 19, cancel: 19,
  edit: 18, "category-edit": 18, preview: 18, plus: 14, camera: 17,
  close: 20, check: 20, delete: 20, expand: 20, move: 20, pencil: 20,
};

export function Icon({ name }: { name: string }) {
  const size = sizes[name] ?? 25;
  return <Image loading="eager" className={`dash-icon icon-${name}`} src={`/dashboard/${name}.svg`} alt="" width={size} height={size} />;
}

export type Item = Product & { hidden?: boolean };

function openModal(node: HTMLDialogElement | null) {
  if (node && !node.open) node.showModal();
}

export function Overlay({ title, close, children }: {
  title: string; close: () => void; children: React.ReactNode;
}) {
  return <dialog className="dash-modal item-overlay" ref={openModal} aria-label={title} onCancel={close}>
    <h2>{title}<button aria-label="بستن" onClick={close}><Icon name="close" /></button></h2>
    {children}
  </dialog>;
}

export function Crop({ photo, change, pick, close, banner = false }: {
  banner?: boolean;
  photo: HTMLImageElement; change: (data: string) => void; pick: () => void; close: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef({ x: 0, y: 0 });
  const [width, height] = banner ? [1432, 400] : [800, 600];
  const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight) * zoom;
  const w = photo.naturalWidth * scale, h = photo.naturalHeight * scale;
  const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(n, limit));
  const x = clamp(pos.x, (w - width) / 2), y = clamp(pos.y, (h - height) / 2);
  function confirm() {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(photo, (width - w) / 2 + x, (height - h) / 2 + y, w, h);
    change(canvas.toDataURL("image/webp", .92));
    close();
  }
  return <Overlay title={banner ? "برش تصویر بنر" : "برش عکس"} close={close}>
    <div className="crop-area" style={{ aspectRatio: width + "/" + height }} onPointerDown={e => {
      e.currentTarget.setPointerCapture(e.pointerId);
      const ratio = width / e.currentTarget.clientWidth;
      drag.current = { x: e.clientX * ratio - x, y: e.clientY * ratio - y };
    }} onPointerMove={e => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const ratio = width / e.currentTarget.clientWidth;
      setPos({ x: clamp(e.clientX * ratio - drag.current.x, (w - width) / 2),
        y: clamp(e.clientY * ratio - drag.current.y, (h - height) / 2) });
    }}>
      <Image src={photo.src} unoptimized alt="" width={width} height={height} draggable={false}
        style={{ width: w * 100 / width + "%", height: h * 100 / height + "%", left: (width - w + 2*x) * 50 / width + "%", top: (height - h + 2*y) * 50 / height + "%" }} />
    </div>
    <p>عکس را داخل کادر جابه‌جا کنید</p>
    <div className="item-zoom" dir="ltr">
      <button aria-label="کوچک‌نمایی" onClick={() => setZoom(Math.max(1, zoom - .25))}>−</button>
      <input type="range" min="1" max="4" step=".01" value={zoom} aria-label="بزرگ‌نمایی عکس" onChange={e => setZoom(Number(e.target.value))} />
      <button aria-label="بزرگ‌نمایی" onClick={() => setZoom(Math.min(4, zoom + .25))}>+</button>
    </div>
    <div className="dash-actions">
      <button className="dash-submit" onClick={confirm}><Icon name="check" />تأیید</button>
      <button className="replace-photo" onClick={pick}><Icon name="camera" />تغییر عکس</button>
    </div>
  </Overlay>;
}

type Props = {
  item: Item;
  categories: string[];
  close: () => void;
  save: (item: Item | null) => void;
};

export function EditItem({ item, categories, close, save }: Props) {
  const adding = !item.id;
  const title = adding ? "افزودن آیتم" : "ویرایش آیتم";
  const [draft, setDraft] = useState(item);
  const [price, setPrice] = useState(adding ? "" : String(item.price));
  const [problem, setProblem] = useState("");
  const [overlay, show] = useState<"category" | "delete" | "discard" | HTMLImageElement>();
  const fileInput = useRef<HTMLInputElement>(null);
  const dismiss = () => show(undefined);
  function update(patch: Partial<Item>) {
    setDraft({ ...draft, ...patch });
    setProblem("");
  }
  function exit() {
    if (price !== (adding ? "" : String(item.price)) ||
      draft.name !== item.name || draft.image !== item.image || draft.description !== item.description ||
      draft.category !== item.category || draft.available !== item.available || !!draft.hidden !== !!item.hidden)
      show("discard");
    else close();
  }
  async function read(file: File) {
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 5242880) {
      dismiss();
      return setProblem("عکس PNG، JPG یا WebP تا ۵ مگابایت انتخاب کنید.");
    }
    const url = URL.createObjectURL(file);
    const photo = new window.Image();
    photo.src = url;
    try {
      await photo.decode();
      setProblem("");
      show(photo);
    } catch {
      URL.revokeObjectURL(url);
      dismiss();
      setProblem("عکس خوانده نشد.");
    }
  }
  useEffect(() => {
    if (typeof overlay === "object") return () => URL.revokeObjectURL(overlay.src);
  }, [overlay]);

  return <dialog aria-label={title} className="dash-modal item-form" ref={openModal}
    onCancel={e => { e.preventDefault(); exit(); }}>
    <form onSubmit={event => {
      event.preventDefault();
      if (overlay) return;
      if (!draft.image) return setProblem("عکس آیتم را انتخاب کنید.");
      if (!draft.name.trim() || !price) return setProblem("نام و قیمت را وارد کنید.");
      if (!draft.category) return show("category");
      save({ ...draft, id: item.id || crypto.randomUUID(), name: draft.name.trim(),
        price: Number(price), description: draft.description.trim() });
    }}>
      <h2>{title}<button type="button" aria-label="بستن" onClick={exit}><Icon name="close" /></button></h2>
      <div className="item-fields">
        <div className="dash-photo">
          {draft.image && <Image unoptimized src={draft.image} alt={draft.name} width={198} height={148} />}
          <label><Icon name="camera" />{draft.image ? "تغییر عکس" : "انتخاب عکس"}
            <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void read(file);
            }} />
          </label>
        </div>
        <label>نام آیتم<input required maxLength={80} placeholder="مثلاً فراپه کارامل"
          value={draft.name} onChange={e => update({ name: e.target.value })} />{!adding && <Icon name="pencil" />}</label>
        <div className="dash-pair">
          <label>قیمت<input required placeholder="۰" inputMode="numeric" value={price ? Number(price).toLocaleString("fa-IR") : ""}
            onChange={e => { setProblem(""); setPrice(e.target.value.replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) % 16)).replace(/\D/g, "").slice(0, 9)); }} />
            <small>تومان</small>
          </label>
          <div className="item-category">دسته‌بندی
            <button type="button" aria-label="انتخاب دسته‌بندی" aria-haspopup="dialog" onClick={() => show("category")}>
              <span>{draft.category || "انتخاب کنید"}</span><Icon name="expand" />
            </button>
          </div>
        </div>
        <label>توضیحات<textarea placeholder="توضیح کوتاهی درباره آیتم بنویسید." rows={2} maxLength={1200}
          value={draft.description} onChange={e => update({ description: e.target.value })} /></label>
        <div className="dash-switches">
          <label>وضعیت موجودی آیتم<input type="checkbox" checked={draft.available} onChange={e => update({ available: e.target.checked })} /></label>
          <label>نمایش در منو<input type="checkbox" checked={!draft.hidden} onChange={e => update({ hidden: !e.target.checked })} /></label>
        </div>
      </div>
      {problem && <p role="alert">{problem}</p>}
      <div className="dash-actions">
        <button className="dash-submit"><Icon name={adding ? "create" : "check"} />{adding ? title : "ذخیره تغییرات"}</button>
        {!adding && <button className="dash-remove" type="button" aria-label="حذف آیتم" onClick={() => show("delete")}><Icon name="delete" /></button>}
      </div>
    </form>
    {overlay === "category" && <Overlay title="انتخاب دسته‌بندی" close={dismiss}>
      {categories.map(category => <button key={category} aria-pressed={draft.category === category}
        onClick={() => { update({ category }); dismiss(); }}>{category}</button>)}
    </Overlay>}
    {typeof overlay === "object" && <Crop key={overlay.src} photo={overlay} close={dismiss}
      pick={() => fileInput.current?.click()} change={image => update({ image })} />}
    {overlay === "delete" && <Overlay title="حذف آیتم" close={dismiss}>
      <div className="dash-warning"><strong>«{item.name}» از منو حذف شود؟</strong>این کار قابل بازگشت نیست.</div>
      <div className="dash-actions">
        <button onClick={dismiss}>انصراف</button>
        <button className="dash-remove" onClick={() => save(null)}><Icon name="delete" />حذف آیتم</button>
      </div>
    </Overlay>}
    {overlay === "discard" && <Overlay title="خروج بدون ذخیره؟" close={dismiss}>
      <div className="dash-warning"><strong>تغییرات {item.name && `«${item.name}»`} ذخیره نشده‌اند.</strong>با خروج، این تغییرات از دست می‌روند.</div>
      <button className="dash-submit" onClick={dismiss}>ادامه ویرایش</button>
      <button className="dash-remove" onClick={close}>خروج بدون ذخیره</button>
    </Overlay>}
  </dialog>;
}


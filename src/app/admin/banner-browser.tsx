import Image from "next/image";
import { Check, ChevronLeft, Ellipsis } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Banner } from "@/lib/catalog";
import { normalizeSearch } from "@/lib/search";
import { Crop, Icon, Overlay, type Item } from "./item-form";
import { useReorder } from "./use-reorder";
import { BannerSchedule, defaultRange, startText, type Schedule } from "./banner-schedule";
import "./banner-browser.css";

type Entry = Banner & { destination: string; visible: boolean; schedule?: Schedule };

export function initialBanners(banners: Banner[], preview: boolean): Entry[] {
  const entries = banners.map(b => ({ ...b, visible: b.visible ?? true, destination: b.destination ?? b.id }));
  if (!preview) return entries;
  const [pizza, croissant, cookie] = entries;
  return [pizza, { ...cookie, schedule: defaultRange() }, { ...croissant, destination: "", visible: false }];
}

function open(node: HTMLDialogElement | null) {
  if (node && !node.open) node.showModal();
}

function BannerStatus({ banner, now, linked }: { banner: Entry; now: number; linked: boolean }) {
  const range = banner.schedule;
  const inactive = !banner.visible || (range && range.end <= now);
  const pending = !inactive && range && range.start > now;
  return <span className="banner-meta">
    <span className="banner-status" data-status={inactive ? "off" : pending ? "pending" : "active"}>
      {inactive ? "غیرفعال" : pending ? "زمان‌بندی‌شده" : "فعال"}
    </span>
    <span className="banner-detail">{pending ? startText(range.start, now) : linked ? "صفحهٔ محصول" : "بدون لینک"}</span>
  </span>;
}

function DeleteBanner({ name, close, remove }: { name: string; close: () => void; remove: () => void }) {
  return <Overlay title="حذف بنر" close={close}>
    <div className="dash-warning"><strong>بنر «{name}» حذف شود؟</strong>فقط بنر حذف می‌شود و محصول در منو می‌ماند.</div>
    <div className="dash-actions">
      <button onClick={close}>انصراف</button>
      <button className="dash-remove" onClick={remove}><Icon name="delete" />حذف بنر</button>
    </div>
  </Overlay>;
}

export function BannerBrowser({ banners, products, add, update }: {
  banners: Entry[]; products: Item[]; add: () => void; update: (next: Entry[], message: string) => void;
}) {
  const { draft, setDraft, bindings, grid } = useReorder<Entry>();
  const [selected, select] = useState<string>();
  const [panel, setPanel] = useState<"actions" | "edit" | "delete">("actions");
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  const current = banners.find(b => b.id === selected);
  const close = () => select(undefined);
  function replace(entry: Entry, message: string) {
    update(banners.map(b => b.id === entry.id ? entry : b), message);
  }
  function remove() {
    update(banners.filter(b => b.id !== selected), "بنر حذف شد");
    close();
  }
  return <div className="item-browser banner-browser">
    <div className="item-tools">
      {draft ? <>
        <button onClick={() => setDraft(undefined)}><Icon name="cancel" />لغو</button>
        <span>بکشید و جابجا کنید</span>
        <button className="save-order" onClick={() => {
          update(draft, "ترتیب بنرها ذخیره شد");
          setDraft(undefined);
        }}><Icon name="done" />ذخیره</button>
      </> : <>
        <button onClick={add}><Icon name="plus" />افزودن بنر</button>
        <button disabled={banners.length < 2} onClick={() => setDraft(banners)}><Icon name="move" />تغییر ترتیب</button>
      </>}
    </div>
    <div className="banner-list" {...(draft && grid)}>
      {(draft ?? banners).map((banner, index) =>
        <button key={banner.id} className={draft ? "banner-row order-card" : "banner-row"}
          aria-label={(draft ? "جابجایی " : "عملیات ") + banner.name}
          {...(draft ? bindings(index) : { onClick: () => { select(banner.id); setPanel("actions"); } })}>
          <span className="banner-art" data-muted={!banner.visible}>
            <Image unoptimized draggable={false} src={banner.image} alt="" width={358} height={100} />
            <span>{banner.name}</span>
          </span>
          <span className="banner-bar">
            <BannerStatus banner={banner} now={now} linked={products.some(p => p.id === banner.destination)} />
            {draft ? <span className="dash-pencil"><Icon name="grip" /></span> : <Ellipsis size={22} strokeWidth={3} />}
          </span>
        </button>
      )}
    </div>
    {!banners.length && <p className="items-empty">هنوز بنری اضافه نشده است.</p>}
    {current && panel === "actions" && <dialog className="dash-modal banner-actions" aria-label={current.name}
      ref={open} onCancel={close}>
      <h2>{current.name}<button aria-label="بستن" onClick={close}><Icon name="close" /></button></h2>
      {!current.visible && <p>این بنر دیگر در منوی مشتری نمایش داده نمی‌شود.</p>}
      <button onClick={() => setPanel("edit")}><Icon name="category-edit" />ویرایش بنر</button>
      <div className="dash-switches"><label>نمایش در منو<input type="checkbox" checked={current.visible}
        onChange={event => replace({ ...current, visible: event.target.checked }, "")} /></label></div>
      <button className="dash-remove" onClick={() => setPanel("delete")}><Icon name="delete" />حذف بنر</button>
    </dialog>}
    {current && panel === "delete" && <DeleteBanner name={current.name} close={close} remove={remove} />}
    {current && panel === "edit" && <BannerForm banner={current} products={products} close={close} remove={remove}
      save={entry => { replace(entry, "تغییرات ذخیره شد"); close(); }} />}
  </div>;
}

export function BannerForm({ banner, products, close, save, remove }: {
  banner?: Entry; products: Item[]; close: () => void; save: (banner: Entry) => void; remove?: () => void;
}) {
  const title = banner ? "ویرایش بنر" : "افزودن بنر";
  const [now] = useState(Date.now);
  const [image, setImage] = useState(banner?.image ?? "");
  const [name, setName] = useState(banner?.name ?? "");
  const [destination, link] = useState(banner?.destination ?? "");
  const [schedule, setSchedule] = useState(banner?.schedule);
  const [problem, warn] = useState("");
  const [panel, show] = useState<"link" | "products" | "schedule" | "delete" | HTMLImageElement>();
  const [query, search] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const target = products.find(p => p.id === destination);
  const dismiss = () => show(undefined);
  const choices = products.filter(p => normalizeSearch(p.name).includes(normalizeSearch(query)));
  return <dialog className="dash-modal item-form banner-form" aria-label={title} ref={open} onCancel={close}>
    <form onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      if (!name.trim() || !image) return warn("نام و عکس بنر را وارد کنید.");
      save({ id: banner?.id ?? crypto.randomUUID(), name: name.trim(), image, destination: target?.id ?? "",
        visible: fields.has("visible"), schedule });
    }}>
      <h2>{title}<button type="button" aria-label="بستن" onClick={close}><Icon name="close" /></button></h2>
      <div className="item-fields">
        <div className={image ? "banner-preview" : "dash-photo"}>
          {image && <span className="banner-art"><Image src={image} alt="" width={326} height={91} unoptimized /><span>{name}</span></span>}
          <label><Icon name="camera" />{image ? "تغییر عکس" : "انتخاب عکس"}
            <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
              const selected = event.target.files?.[0];
              event.target.value = "";
              if (!selected) return;
              dismiss();
              if (!["image/jpeg","image/png","image/webp"].includes(selected.type) || selected.size > 5242880)
                return warn("عکس PNG، JPG یا WebP تا ۵ مگابایت انتخاب کنید.");
              const reader = new FileReader();
              reader.onload = async () => {
                const photo = new window.Image();
                photo.src = String(reader.result);
                try { await photo.decode(); warn(""); show(photo); }
                catch { warn("عکس خوانده نشد."); }
              };
              reader.onerror = () => warn("عکس خوانده نشد.");
              reader.readAsDataURL(selected);
            }} />
          </label>
        </div>
        <label>نام بنر<input name="name" required maxLength={80} value={name} onChange={e => setName(e.target.value)} placeholder="مثلاً پیشنهاد صبحانه" /></label>
        <div className="item-category">مقصد بنر
          <button type="button" aria-label="مقصد بنر" onClick={() => show("link")}><span>{target?.name ?? "بدون لینک"}</span><Icon name="expand" /></button>
        </div>
        <div className="item-category">زمان‌بندی نمایش
          <button type="button" aria-label="زمان‌بندی نمایش" onClick={() => show("schedule")}>
            <span>{schedule ? startText(schedule.start, now) : "بدون محدودیت زمانی"}</span><Icon name="expand" />
          </button>
        </div>
        <div className="dash-switches"><label>نمایش بنر در منو<input type="checkbox" name="visible" defaultChecked={banner?.visible ?? true} /></label></div>
        {problem && <p role="alert">{problem}</p>}
      </div>
      <div className="dash-actions">
        <button className="dash-submit"><Icon name={banner ? "check" : "create"} />{banner ? "ذخیره تغییرات" : title}</button>
        {remove && <button className="dash-remove" type="button" aria-label="حذف بنر" onClick={() => show("delete")}><Icon name="delete" /></button>}
      </div>
    </form>
    {panel === "delete" && remove && <DeleteBanner name={banner!.name} close={dismiss} remove={remove} />}
    {panel === "schedule" && <BannerSchedule value={schedule} close={dismiss} save={range => { setSchedule(range); dismiss(); }} />}
    {panel === "link" && <Overlay title="مقصد بنر" close={dismiss}>
      <p>با لمس بنر چه اتفاقی بیفتد؟</p>
      <button className="banner-option" onClick={() => { link(""); dismiss(); }}>بدون لینک{!target && <Check size={18} />}</button>
      <button className="banner-option" onClick={() => { search(""); show("products"); }}>صفحه محصول<ChevronLeft size={18} /></button>
    </Overlay>}
    {panel === "products" && <Overlay title="انتخاب محصول" close={dismiss}>
      <input placeholder="جستجوی محصول" aria-label="جستجوی محصول" value={query} onChange={e => search(e.target.value)} />
      {choices.map(p => <button className="banner-option" key={p.id} onClick={() => { link(p.id); dismiss(); }}>
        {p.name}{p.id === destination && <Check size={18} />}</button>)}
      {!choices.length && <p>محصولی پیدا نشد.</p>}
    </Overlay>}
    {typeof panel === "object" && <Crop banner photo={panel} close={dismiss} change={setImage} pick={() => file.current?.click()} />}
  </dialog>;
}

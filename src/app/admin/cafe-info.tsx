import { useRef, useState } from "react";
import { ArrowLeft, Layers } from "lucide-react";
import type { Profile } from "@/lib/catalog";
import { HoursEditor, HoursSummary, Sheet, week } from "./cafe-hours";
import "./cafe-info.css";

type Point = { x: number; y: number };

export function initialInfo(profile: Profile) {
  return { ...profile, instagram: profile.instagram ? "@" + profile.instagram : "",
    schedule: profile.schedule ?? week, position: profile.position ?? { x: 0, y: 0 } };
}
type Info = ReturnType<typeof initialInfo>;

function MapView({ point, move }: { point: Point; move?: (next: Point) => void }) {
  const start = useRef({ x: 0, y: 0 });
  const clamp = (n: number) => Math.min(120, Math.max(-120, n));
  return <div className="cafe-map" role={move ? "application" : undefined} aria-label={move ? "جابه‌جایی نقشه با لمس یا کلیدهای جهت" : undefined}
    tabIndex={move ? 0 : undefined} onPointerDown={event => {
      if (!move || !event.isPrimary) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { x: event.clientX - point.x, y: event.clientY - point.y };
    }} onPointerMove={event => {
      if (event.currentTarget.hasPointerCapture(event.pointerId))
        move?.({ x: clamp(event.clientX - start.current.x), y: clamp(event.clientY - start.current.y) });
    }} onKeyDown={event => {
      if (!move || !event.key.startsWith("Arrow")) return;
      event.preventDefault();
      move({ x: clamp(point.x + (event.key === "ArrowRight" ? 10 : event.key === "ArrowLeft" ? -10 : 0)),
        y: clamp(point.y + (event.key === "ArrowDown" ? 10 : event.key === "ArrowUp" ? -10 : 0)) });
    }}>
    <div className="map-roads" style={{ transform: `translate(${point.x}px, ${point.y}px)` }}>
      <svg viewBox="0 0 1024 527" aria-hidden="true">
        <path fill="#5a5a5a" d="M445 171H581V353H445Z" />
        <path stroke="#b8b8b8" strokeWidth="18" fill="none" d="M436 176Q504 176 545 209T600 245 M546 154Q598 282 487 354" />
      </svg>
    </div>
    <svg className="map-pin" viewBox="0 0 132 168" aria-hidden="true">
      <path fill="#fbfbfb" fillRule="evenodd" d="M66 168C34 132 0 105 0 66a66 66 0 1 1 132 0c0 39-34 66-66 102ZM66 42a24 24 0 1 0 0 48 24 24 0 1 0 0-48Z" />
    </svg>
  </div>;
}

function Location({ info, apply, close }: { info: Info; apply: (point: Point) => void; close: () => void }) {
  const [point, move] = useState(info.position);
  return <Sheet title="موقعیت کافه" close={close}>
    <MapView point={point} move={move} />
    <div className="map-caption"><b>{info.address || "موقعیت کافه"}</b><p>نقشه را جابه‌جا کنید تا نشانه روی محل کافه قرار بگیرد.</p></div>
    <button className="cafe-primary" onClick={() => apply(point)}>تأیید موقعیت</button>
  </Sheet>;
}

const fields = { name: "نام کافه", slogan: "شعار", instagram: "اینستاگرام", phone: "شماره تماس", address: "آدرس کافه" };
export function CafeInfo({ info, save }: { info: Info; save: (value: Info) => void }) {
  const [draft, setDraft] = useState(info);
  const [panel, show] = useState<"hours" | "location" | "saved">();
  const close = () => show(undefined);
  function field(key: keyof typeof fields) {
    const latin = key === "instagram" || key === "phone";
    return <label>{fields[key]}
      <input name={key} dir={latin ? "ltr" : "rtl"} value={draft[key]} required={key === "name"}
        maxLength={{ name: 40, slogan: 160, phone: 24, instagram: 31, address: 160 }[key]}
        placeholder={key === "instagram" ? "@vohu.cafe" : fields[key]}
        inputMode={key === "phone" ? "tel" : "text"}
        onChange={event => {
          event.target.setCustomValidity("");
          setDraft({ ...draft, [key]: event.target.value });
        }} onInvalid={event => key === "name" && event.currentTarget.setCustomValidity("نام کافه را وارد کنید.")} />
    </label>;
  }
  return <><form className="cafe-info" onSubmit={event => {
    event.preventDefault();
    const name = draft.name.trim();
    const instagram = draft.instagram.trim().replace(/^@/, "");
    const phone = draft.phone.trim().replace(/[۰-۹٠-٩]/g, n => String(n.charCodeAt(0) % 16));
    const checks: [string, boolean, string][] = [
      ["name", !!name, "نام کافه را وارد کنید."],
      ["instagram", /^[a-zA-Z0-9._]{0,30}$/.test(instagram), "نام کاربری اینستاگرام را بررسی کنید."],
      ["phone", /^[+0-9 ()-]*$/.test(phone), "شماره تماس را بررسی کنید."],
    ];
    for (const [key, valid, message] of checks) {
      if (valid) continue;
      const input = event.currentTarget.elements.namedItem(key);
      if (input instanceof HTMLInputElement) { input.setCustomValidity(message); input.reportValidity(); }
      return;
    }
    const next = { ...draft, name, phone, instagram: instagram ? "@" + instagram : "" };
    setDraft(next);
    save(next);
    show("saved");
  }}>
    {field("name")}{field("slogan")}
    <div>ساعت کاری
      {draft.hours ? <button type="button" className="hours-summary" onClick={() => show("hours")}>{draft.hours} · ویرایش</button> :
        <HoursSummary hours={draft.schedule} edit={() => show("hours")} />}
    </div>
    {field("instagram")}{field("phone")}{field("address")}
    <div>موقعیت مکانی
      <button type="button" className="map-preview" onClick={() => show("location")}>
        <MapView point={draft.position} /><span>ویرایش موقعیت</span>
      </button>
    </div>
    <button className="cafe-primary cafe-save">ذخیره تغییرات</button>
  </form>
    {panel === "hours" && <HoursEditor hours={draft.schedule} close={close}
      apply={schedule => { setDraft({ ...draft, schedule, hours: "" }); close(); }} />}
    {panel === "location" && <Location info={draft} close={close}
      apply={position => { setDraft({ ...draft, position }); close(); }} />}
    {panel === "saved" && <dialog className="cafe-saved" aria-label="تغییرات ذخیره شد" onCancel={close}
      ref={node => { if (node && !node.open) node.showModal(); }}>
      <h2>اطلاعات کافه<button type="button" aria-label="بازگشت" onClick={close}><ArrowLeft size={20} /></button></h2>
      <div><span><Layers size={24} /></span><strong>تغییرات ذخیره شد</strong>
        <p>اطلاعات جدید کافه در این پیش‌نمایش ذخیره شد.</p>
      </div>
      <button className="cafe-primary" type="button" onClick={close}>بازگشت به اطلاعات کافه</button>
    </dialog>}
  </>;
}

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowLeft, ChevronLeft, CirclePause, Copy, Layers, Link as LinkIcon, Lock, LogOut, MonitorSmartphone, Moon, QrCode, Trash2, type LucideIcon } from "lucide-react";
import { savePreference, toggleTheme } from "@/components/shared/preferences";
import { QRCodeCanvas } from "qrcode.react";
import { useRouter } from "next/navigation";
import { PinForm } from "./settings-pin";
import "./settings.css";

export const demoSettings = { paused: false, otherDevice: true, pin: "123456" };
type Props = {
  cafe: string;
  settings: typeof demoSettings;
  update: (next: typeof demoSettings) => void;
  logout?: () => void;
  busy?: boolean;
  error?: string;
};
const titles = {
  qr: "کد QR منو", print: "نسخهٔ چاپی", link: "اشتراک‌گذاری منو", copied: "اشتراک‌گذاری منو", failed: "اشتراک‌گذاری منو",
  pause: "توقف نمایش منو", paused: "وضعیت منو", resume: "فعال‌سازی منو",
  password: "تغییر رمز ورود", changed: "تغییر رمز ورود", devices: "دستگاه‌های متصل", disconnect: "قطع دسترسی",
  others: "خروج از سایر دستگاه‌ها", remove: "حذف کامل منو", confirm: "تأیید حذف منو", deleted: "حذف منو",
};
type Page = keyof typeof titles;
const parent: Partial<Record<Page, Page>> = { print: "qr", copied: "link", failed: "link", disconnect: "devices", others: "devices", confirm: "remove" };

function subscribe(refresh: () => void) {
  const observer = new MutationObserver(refresh);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme", "data-view"] });
  return () => observer.disconnect();
}

function Summary({ icon: Icon, title, text, tone = "", children }: {
  icon: LucideIcon; title: string; text: string; tone?: "success" | "warning" | "error" | ""; children?: ReactNode;
}) {
  return <div className="settings-summary" data-tone={tone}>
    <span><Icon size={24} /></span><strong>{title}</strong><p>{text}</p>{children}
  </div>;
}

function Row({ icon: Icon, name, hint, active, children, action, danger, disabled, label }: {
  icon: LucideIcon; name: string; hint?: string; active?: boolean; children?: ReactNode;
  action: React.MouseEventHandler<HTMLButtonElement>; danger?: boolean; disabled?: boolean; label?: string;
}) {
  return <button className="setting-row" data-danger={danger} aria-label={label || name}
    role={active === undefined ? undefined : "switch"} aria-checked={active} disabled={disabled} onClick={action}>
    <Icon size={24} /><span>{name}{hint && <small>{hint}</small>}</span>
    {active !== undefined ? <i /> : children ?? <ChevronLeft size={22} />}
  </button>;
}

export function Settings({ cafe, settings, update, logout, busy, error }: Props) {
  const router = useRouter();
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark", () => false);
  const list = useSyncExternalStore(subscribe, () => document.documentElement.dataset.view === "list", () => false);
  const [page, show] = useState<Page>();
  const qr = useRef<HTMLCanvasElement>(null);
  const url = typeof window === "undefined" ? "" : new URL("/menu", window.location.origin).href;
  const close = () => show(undefined);
  const back = () => show(page && parent[page]);
  async function copy() {
    try { await navigator.clipboard.writeText(url); show("copied"); }
    catch { show("failed"); }
  }
  function download() {
    if (!qr.current) return;
    const link = document.createElement("a");
    link.download = "vohu-menu-qr.png";
    link.href = qr.current.toDataURL("image/png");
    link.click();
    show("print");
  }
  const done = <button className="primary" onClick={close}>بازگشت به تنظیمات</button>;
  const cancel = <button onClick={close}>انصراف</button>;
  const resume = <button className="primary" onClick={() => { update({ ...settings, paused: false }); show("resume"); }}>فعال کردن منو</button>;
  function content() {
    switch (page) {
      case "qr":
      case "print":
        return <>
          <Summary icon={QrCode} title={page === "qr" ? cafe : "کد آماده چاپ است"} tone={page === "qr" ? "" : "success"}
            text={page === "qr" ? "برای دیدن منو، دوربین گوشی را روی کد بگیرید." : "کد را با حاشیه سفید چاپ کنید و پیش از نصب روی میز، آن را با دوربین گوشی امتحان کنید."}>
            <QRCodeCanvas ref={qr} value={url} size={1200} level="M" marginSize={4} title="کد QR منو" />
          </Summary>
          <footer>{page === "print" ? <button className="primary" onClick={back}>بازگشت به کد QR</button> : <>
            <button className="primary" onClick={download}>دانلود برای چاپ</button>
            <button onClick={() => show("link")}>اشتراک‌گذاری لینک</button>
          </>}</footer>
        </>;
      case "link":
      case "failed":
      case "copied":
        return <>
          <Summary icon={page === "link" ? LinkIcon : Copy} title={page === "link" ? "لینک منو" : page === "copied" ? "لینک کپی شد" : "لینک کپی نشد"}
            tone={page === "link" ? "" : page === "copied" ? "success" : "error"}
            text={page === "failed" ? "لینک را انتخاب و دستی کپی کنید." : "این لینک را برای مشتری‌ها بفرستید یا در پروفایل کافه قرار دهید."}>
            <div className="settings-note"><b dir="ltr">{url}</b><small>{/^(localhost|127\.)/.test(location.hostname) ? "لینک محلی منو" : "لینک عمومی منو"}</small></div>
          </Summary>
          <footer>{page === "copied" ? done : <button className="primary" onClick={copy}>{page === "failed" ? "تلاش مجدد" : "کپی لینک"}</button>}
            <button onClick={() => show("qr")}>نمایش کد QR</button></footer>
        </>;
      case "pause":
        return <>
          <Summary icon={CirclePause} tone="warning" title="منو موقتاً غیرفعال شود؟"
            text="در این پیش‌نمایش، توقف نمایش منو شبیه‌سازی می‌شود. آیتم‌ها و تنظیمات حفظ می‌شوند." />
          <footer><button className="danger" onClick={() => { update({ ...settings, paused: true }); show("paused"); }}>غیرفعال کردن منو</button>{cancel}</footer>
        </>;
      case "paused":
        return <>
          <Summary icon={CirclePause} tone="warning" title="منو غیرفعال است" text="همچنان می‌توانید منو را ویرایش کنید. این وضعیت فقط در پیش‌نمایش اعمال می‌شود.">
            <div className="settings-note">لینک و کد QR قبلی حفظ شده‌اند.</div>
          </Summary>
          <footer>{resume}<button onClick={close}>بازگشت به تنظیمات</button></footer>
        </>;
      case "resume":
        return <><Summary icon={CirclePause} tone="success" title="منو دوباره فعال شد" text="لینک و کد QR منو تغییری نکرده‌اند." /><footer>{done}</footer></>;
      case "password":
      case "confirm":
        return <PinForm key={page} deleting={page === "confirm"} cafe={cafe} pin={settings.pin} close={close}
          submit={pin => {
            if (pin) { update({ ...settings, pin }); show("changed"); }
            else show("deleted");
          }} />;
      case "changed":
        return <><Summary icon={Lock} tone="success" title="رمز ورود تغییر کرد" text="رمز جدید فقط تا زمان بازخوانی پیش‌نمایش معتبر است." /><footer>{done}</footer></>;
      case "devices":
        return <>
          <div className="settings-devices">
            <p>دستگاه‌های واردشده به حساب کافه را مدیریت کنید.</p>
            <div className="settings-note"><b dir="ltr">Chrome · Windows</b><small>این دستگاه · فعال</small></div>
            {settings.otherDevice && <div className="settings-note"><b dir="ltr">Safari · iPhone</b>
              <small>آخرین فعالیت امروز، ۱۰:۴۵</small><button onClick={() => show("disconnect")}>قطع دسترسی</button></div>}
          </div>
          <footer>{settings.otherDevice ? <><button className="danger" onClick={() => show("others")}>خروج از سایر دستگاه‌ها</button>
            <button onClick={close}>بازگشت</button></> : done}</footer>
        </>;
      case "disconnect":
      case "others":
        return <>
          <Summary icon={MonitorSmartphone} tone="warning" title={page === "others" ? "از سایر دستگاه‌ها خارج شوید؟" : "از این دستگاه خارج شوید؟"}
            text="برای دسترسی دوباره به داشبورد روی این دستگاه، وارد کردن رمز لازم است.">
            <div className="settings-note" dir="ltr">Safari · iPhone</div>
          </Summary>
          <footer><button className="danger" onClick={() => { update({ ...settings, otherDevice: false }); show("devices"); }}>
            {page === "others" ? "خروج از سایر دستگاه‌ها" : "قطع دسترسی"}</button><button onClick={back}>انصراف</button></footer>
        </>;
      case "remove":
        return <>
          <Summary icon={Trash2} tone="warning" title={`منوی ${cafe} حذف شود؟`} text="با حذف منو، همهٔ آیتم‌ها، دسته‌بندی‌ها و بنرها حذف می‌شوند. لینک و کد QR منو دیگر کار نمی‌کنند.">
            <div className="settings-note">این کار برگشت‌پذیر نیست.</div>
          </Summary>
          <footer><button className="danger" onClick={() => show("confirm")}>ادامه برای حذف</button>{cancel}</footer>
        </>;
      case "deleted":
        return <><Summary icon={Trash2} tone="success" title="شبیه‌سازی حذف انجام شد" text="هیچ داده‌ای از منوی کافه حذف نشده است." /><footer>{done}</footer></>;
    }
  }

  return <div className="admin-settings">
    <h2>نمایش و پوسته</h2>
    <Row icon={Moon} name="حالت تیره" hint="فعال‌سازی حالت تیره" active={dark} action={toggleTheme} />
    <Row icon={Layers} name="نمایش فهرستی آیتم‌ها" hint="نمایش آیتم‌ها به صورت لیست" active={list}
      action={() => savePreference("view", list ? "grid" : "list")} />
    <h2>اشتراک‌گذاری منو</h2>
    <Row icon={QrCode} name="کد QR منو" hint="مشاهده و دانلود برای چاپ" action={() => show("qr")} />
    <div className="settings-link">
      <Row icon={LinkIcon} name="لینک منو" action={() => show("link")}><span /></Row>
      <button className="row-pill" aria-label="کپی لینک منو" onClick={copy}>کپی<Copy size={18} /></button>
    </div>
    <Row icon={CirclePause} name="غیرفعال‌سازی موقت منو" hint={settings.paused ? "منو در پیش‌نمایش غیرفعال است" : "منو از دید مشتریان پنهان می‌شود"}
      active={settings.paused} action={() => show(settings.paused ? "paused" : "pause")} />
    <h2>حساب کاربری</h2>
    <Row icon={Lock} name="رمز ورود" hint="۶ رقمی" action={() => show("password")}><span className="row-pill">تغییر<ChevronLeft size={18} /></span></Row>
    <Row icon={MonitorSmartphone} name="دستگاه‌های متصل" hint="مشاهده و مدیریت نشست‌ها" action={() => show("devices")} />
    <Row icon={LogOut} name="خروج از حساب" label="خروج" danger disabled={busy} action={logout ?? (() => router.push("/admin"))} />
    <Row icon={Trash2} name="حذف کامل منو" danger hint="این کار برگشت‌پذیر نیست" action={() => show("remove")} />
    {error && <p role="alert">{error}</p>}
    {page && <dialog key={page} className="setting-page" aria-label={titles[page]} onCancel={back}
      ref={node => { if (node && !node.open) node.showModal(); }}>
      <h2>{titles[page]}<button aria-label="برگشت" onClick={back}><ArrowLeft size={21} /></button></h2>
      {content()}
    </dialog>}
  </div>;
}

import { useState } from "react";
import { Icon, Overlay } from "./item-form";

export type Schedule = { start: number; end: number };

const calendar = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
  year: "numeric", month: "2-digit", day: "2-digit",
});
const persian = (s: string) => s.replace(/\d/g, n => "۰۱۲۳۴۵۶۷۸۹"[Number(n)]);
const digits = (s: string) => s.replace(/[۰-۹٠-٩]/g, n => String(n.charCodeAt(0) % 16));
const dateText = (t: number) => persian(calendar.format(t));
const timeText = (t: number) => new Date(t).toTimeString().slice(0, 5);

export function defaultRange(): Schedule {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(8, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 10);
  end.setHours(22);
  return { start: +start, end: +end };
}

export function startText(start: number, now: number) {
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const day = dateText(start) === dateText(+tomorrow) ? "فردا" :
    dateText(start) === dateText(now) ? "امروز" : dateText(start);
  return `از ${day}، ساعت ${persian(timeText(start).replace(/:00$/, "").replace(/^0(?=\d)/, ""))}`;
}

// Find the local calendar day through Intl, including leap-year validation.
function parseDay(input: string, time: string) {
  const parts = digits(input).trim().match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
  time = digits(time.trim());
  if (!parts || !/^([01]?\d|2[0-3]):[0-5]\d$/.test(time)) return NaN;
  const target = parts.slice(1).map(s => s.padStart(2, "0")).join("/");
  const [hours, minutes] = time.split(":").map(Number);
  let low = 0, high = 366;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const date = new Date(Number(parts[1]) + 621, 2, 19 + mid, hours, minutes);
    const label = calendar.format(date);
    if (label === target) return +date;
    if (label < target) low = mid + 1;
    else high = mid - 1;
  }
  return NaN;
}

export function BannerSchedule({ value, close, save }: {
  value?: Schedule; close: () => void; save: (range?: Schedule) => void;
}) {
  const [enabled, enable] = useState(true);
  const [range] = useState(value ?? defaultRange);
  const [error, warn] = useState("");
  return <Overlay title="زمان نمایش بنر" close={close}>
    <form className="banner-schedule" onSubmit={event => {
      event.preventDefault();
      if (!enabled) return save();
      const fields = new FormData(event.currentTarget);
      const read = (key: string) => parseDay(String(fields.get(key)), String(fields.get(key + "Time")));
      const start = read("start"), end = read("end");
      if (!Number.isFinite(start + end)) return warn("تاریخ شمسی را مانند ۱۴۰۵/۱۰/۰۱ وارد کنید.");
      if (end <= start) return warn("پایان نمایش باید بعد از شروع باشد.");
      save({ start, end });
    }}>
      <div className="dash-switches"><label>زمان‌بندی نمایش<input type="checkbox" checked={enabled}
        onChange={event => { enable(event.target.checked); warn(""); }} /></label></div>
      {(["start", "end"] as const).map(key => {
        const label = key === "start" ? "شروع" : "پایان";
        return <fieldset disabled={!enabled} key={key}>
          <label>تاریخ {label}<input required name={key} dir="ltr" defaultValue={dateText(range[key])} /></label>
          <label>ساعت {label}<input required name={key + "Time"} dir="ltr" maxLength={5} defaultValue={persian(timeText(range[key]))} /></label>
        </fieldset>;
      })}
      {error && <p role="alert">{error}</p>}
      <button className="dash-submit"><Icon name="check" />تأیید زمان‌بندی</button>
    </form>
  </Overlay>;
}

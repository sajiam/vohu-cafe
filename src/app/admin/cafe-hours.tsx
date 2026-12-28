import { useState } from "react";
import { ChevronLeft, X } from "lucide-react";

const days = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const times = Array.from({ length: 48 }, (_, i) =>
  String(Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00"));
const fa = (time: string) => time.replace(/\d/g, n => "۰۱۲۳۴۵۶۷۸۹"[Number(n)]);
type Hours = { start: string; end: string; open: boolean };
export const week = days.map((_, i) => ({ start: i === 6 ? "16:00" : "09:00", end: "23:00", open: true }));

export function Sheet({ title, children, close }: {
  title: string; children: React.ReactNode; close: () => void;
}) {
  return <dialog className="cafe-sheet" aria-label={title} ref={node => { if (node && !node.open) node.showModal(); }}
    onCancel={close} onClick={event => {
      if (event.target === event.currentTarget && event.clientY < event.currentTarget.getBoundingClientRect().top) close();
    }}>
    <h2>{title}<button type="button" aria-label="بستن" onClick={close}><X size={24} strokeWidth={2.7} /></button></h2>
    {children}
  </dialog>;
}

export function HoursSummary({ hours, edit }: { hours: Hours[]; edit: () => void }) {
  const groups: { from: number; to: number; value: Hours }[] = [];
  hours.forEach((value, i) => {
    const prev = groups.at(-1);
    if (prev && prev.value.open === value.open && (!value.open ||
      (prev.value.start === value.start && prev.value.end === value.end))) prev.to = i;
    else groups.push({ from: i, to: i, value });
  });
  return <button type="button" className="hours-summary" aria-label="تنظیم ساعت کاری" onClick={edit}>
    <span>{groups.map(({ from, to, value }) =>
      <span className="hours-line" key={from}>
        <span>{days[from]}{to !== from && " تا " + days[to]}</span>
        {value.open ? <span><b>{fa(value.start)}</b> تا <b>{fa(value.end)}</b></span> : <b>بسته</b>}
      </span>)}</span>
    <span className="hours-edit">ویرایش<ChevronLeft size={20} /></span>
  </button>;
}

const timeKeys = ["start", "end"] as const;
const label = { start: "شروع", end: "پایان" };

export function HoursEditor({ hours, close, apply }: {
  hours: Hours[]; close: () => void; apply: (next: Hours[]) => void;
}) {
  const [rows, setRows] = useState(hours);
  const [group, setGroup] = useState<Hours>();
  const [selected, select] = useState([0, 1, 2, 3, 4, 5]);
  const [picker, pick] = useState<{ index: number; key: keyof typeof label; time: string }>();
  const [error, warn] = useState("");
  function change(index: number, patch: Partial<Hours>) {
    warn("");
    if (group) setGroup({ ...group, ...patch });
    else setRows(rows.map((row, i) => i === index ? { ...row, ...patch } : row));
  }
  function submit() {
    if (group && !selected.length) return warn("حداقل یک روز را انتخاب کنید.");
    const next = rows.map((row, i) => group && selected.includes(i) ? group : row);
    const invalid = next.findIndex(row => row.open && row.start === row.end);
    if (invalid >= 0) return warn("ساعت شروع و پایان " + days[invalid] + " یکسان است.");
    apply(next);
  }
  if (picker) return <Sheet title={"ساعت " + label[picker.key]} close={() => pick(undefined)}>
    <div className="time-grid">{times.map(time =>
      <button key={time} aria-pressed={picker.time === time} onClick={() => pick({ ...picker, time })}>
        {fa(time)}
      </button>)}</div>
    <button className="cafe-primary" onClick={() => {
      change(picker.index, { [picker.key]: picker.time }); pick(undefined);
    }}>تأیید ساعت</button>
  </Sheet>;

  return <Sheet title="ساعت کاری" close={group ? () => { setGroup(undefined); warn(""); } : close}>
    {group ? <div className="group-hours">
      <div className="group-times">{timeKeys.map(key =>
        <button key={key} disabled={!group.open} onClick={() => pick({ key, index: 0, time: group[key] })}>
          {label[key]}<b>{fa(group[key])}</b>
        </button>)}</div>
      <div className="group-line">روزهای هفته<button onClick={() => {
        select(selected.length === 7 ? [] : days.map((_, i) => i)); warn("");
      }}>{selected.length === 7 ? "لغو انتخاب همه" : "همه روزها"}</button></div>
      <div className="day-options">{days.map((day, i) =>
        <button key={day} aria-pressed={selected.includes(i)} onClick={() => {
          select(selected.includes(i) ? selected.filter(n => n !== i) : [...selected, i]); warn("");
        }}>{day}</button>)}</div>
      <div className="group-line">وضعیت کافه<div className="group-status">
        {[true, false].map(open => <button key={String(open)} aria-pressed={group.open === open}
          onClick={() => change(0, { open })}>{open ? "باز" : "بسته"}</button>)}
      </div></div>
    </div> : <div className="daily-hours">
      <div className="hours-tools">
        <button onClick={() => { setRows(rows.map(() => rows[0])); warn(""); }}>اعمال ساعت شنبه برای همهٔ روزها</button>
        <button onClick={() => { setGroup(rows[0]); warn(""); }}>انتخاب گروهی</button>
      </div>
      <div className="week-row week-header"><span>روز هفته</span><span>شروع</span><span>پایان</span><span>وضعیت</span></div>
      {rows.map((row, i) => <div key={i} className="week-row">
        <span>{days[i]}</span>
        {timeKeys.map(key => <button key={key} aria-label={label[key] + " " + days[i]} disabled={!row.open}
          onClick={() => pick({ index: i, key, time: row[key] })}>{row.open ? fa(row[key]) : "—"}</button>)}
        <button className="day-status" aria-label={"وضعیت " + days[i]} aria-pressed={row.open}
          onClick={() => change(i, { open: !row.open })}>{row.open ? "باز" : "بسته"}</button>
      </div>)}
    </div>}
    {error && <p role="alert">{error}</p>}
    <button className="cafe-primary" onClick={submit}>{group ? "اعمال برای روزهای انتخاب‌شده" : "اعمال برنامه"}</button>
  </Sheet>;
}

import { useState } from "react";
import { Trash2 } from "lucide-react";

export function PinForm({ deleting, cafe, pin, submit, close }: {
  deleting: boolean; cafe: string; pin: string; submit: (value?: string) => void; close: () => void;
}) {
  const labels = deleting ? ["رمز ورود"] : ["رمز فعلی", "رمز جدید", "تکرار رمز جدید"];
  const [values, set] = useState(() => labels.map(() => ""));
  const [error, fail] = useState("");
  const ready = values.every(v => v.length === 6);
  const mismatch = values[1] !== values[2];
  return <form className="settings-pin" onSubmit={event => {
    event.preventDefault();
    if (!ready) return;
    if (values[0] !== pin) return fail("رمز ورود درست نیست.");
    if (mismatch) return fail("تکرار رمز جدید مطابقت ندارد.");
    submit(values[1]);
  }}>
    <div className="settings-fields" data-delete={deleting}>
      {deleting && ready && <div className="settings-summary" data-tone="warning"><span><Trash2 size={24} /></span><strong>آخرین مرحله حذف</strong></div>}
      <p>{deleting ? `برای شبیه‌سازی حذف منوی ${cafe} رمز آزمایشی را وارد کنید.` : "از رمز آزمایشی ۶ رقمی استفاده کنید."}</p>
      {labels.map((label, index) => {
        const invalid = !!error && index === (values[0] === pin ? 2 : 0);
        return <label key={label} className="settings-code">{label}
          <span dir="ltr">
            <input type="password" aria-label={label} aria-invalid={invalid} autoComplete="off" inputMode="numeric"
              maxLength={6} value={values[index]} onChange={event => {
                const value = event.target.value.replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) % 16)).replace(/\D/g, "");
                set(values.map((old, i) => index === i ? value : old));
                fail("");
              }} />
            {Array.from({ length: 6 }, (_, i) => <i key={i} aria-hidden="true" data-current={i === Math.min(values[index].length, 5)}>
              {values[index][i] ? "●" : "−"}
            </i>)}
          </span>
          {invalid && <small role="alert">{error}</small>}
        </label>;
      })}
      {deleting && !ready && <div className="settings-note">پس از حذف، بازیابی منو ممکن نیست.</div>}
    </div>
    <footer><button className={deleting ? "danger" : "primary"} disabled={!ready}>
      {error ? "تلاش مجدد" : deleting ? "حذف کامل منو" : "ذخیره رمز"}
    </button><button type="button" onClick={close}>انصراف</button></footer>
  </form>;
}

import { useEffect } from "react";
import { ChevronLeft } from "lucide-react";
import "./login.css";

const digits = (value: string) =>
  value.replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) % 16));

type Props = {
  pin: string;
  busy: boolean;
  error: string;
  onChange: (pin: string) => void;
  onSubmit: () => void;
};

export function Login({ pin, busy, error, onChange, onSubmit }: Props) {
  const ready = !busy && pin.length === 6;
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(onSubmit, 600);
    return () => window.clearTimeout(timer);
  }, [ready, pin, onSubmit]);

  const message = busy ? "در حال بررسی…" : "رمز اختصاصی ۶ رقمی را وارد کنید.";

  return (
    <main className="admin-login" dir="rtl" lang="fa">
      <form
        data-state={error ? "error" : "input"}
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) onSubmit();
        }}
      >
        <h1>کافه وُهو</h1>
        <p>لحظات بهتر، با قهوه خوب</p>
        <label dir="ltr">
          <input
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            aria-label="رمز ورود"
            aria-describedby="login-message"
            aria-invalid={!!error}
            required
            minLength={6}
            maxLength={6}
            readOnly={busy}
            value={pin}
            onChange={(event) => onChange(digits(event.target.value).replace(/\D/g, ""))}
          />
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index} aria-hidden="true" data-current={index === Math.min(pin.length, 5)}>
              {pin[index] && "●"}
            </span>
          ))}
        </label>
        <div id="login-message" role={error ? "alert" : "status"}>
          {error || message}
        </div>
        <button type="submit" disabled={!ready}>
          ورود به داشبورد
          <ChevronLeft aria-hidden />
        </button>
        <a href="/menu">
          مشاهده منوی کافه
          <ChevronLeft aria-hidden />
        </a>
      </form>
    </main>
  );
}

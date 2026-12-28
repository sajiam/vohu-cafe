import { ChevronLeft } from "lucide-react";
import "./login.css";

const digits = (value: string) =>
  value.replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) % 16));

type Props = {
  pin: string;
  busy: boolean;
  error: string;
  signedIn: boolean;
  onChange: (pin: string) => void;
  onSubmit: () => void;
};

export function Login({ pin, busy, error, signedIn, onChange, onSubmit }: Props) {
  const ready = !busy && !signedIn && pin.length === 6;
  const message = signedIn
    ? "در حال ورود به داشبورد…"
    : busy ? "در حال بررسی…" : "رمز اختصاصی ۶ رقمی را وارد کنید.";

  return (
    <main className="admin-login" dir="rtl" lang="fa">
      <form
        data-state={error ? "error" : signedIn ? "success" : "input"}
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
            readOnly={busy || signedIn}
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

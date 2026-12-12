export default function Loading() {
  return (
    <main className="loading-screen startup-loading-screen" aria-label="کافه وُهو">
      <header className="loading-brand">
        <h1>کافه وُهو</h1>
        <p>لحظات بهتر، با قهوه خوب</p>
      </header>
      <div className="loading-status" role="status" aria-live="polite" aria-atomic="true">
        <div className="loading-track" aria-hidden="true"><span className="loading-segment" /></div>
        <p>در حال دم‌آوری تجربه‌ای متفاوت…</p>
      </div>
    </main>
  );
}

export default function ConnectionScreen({ retry }: { retry: () => void }) {
  return (
    <main className="loading-screen connection-error-screen" aria-label="کافه وُهو">
      <header className="loading-brand">
        <h1>کافه وُهو</h1>
        <p>لحظات بهتر، با قهوه خوب</p>
      </header>
      <section className="connection-error-content" aria-labelledby="connection-title">
        <h2 id="connection-title">اتصال به اینترنت برقرار نیست</h2>
        <p>
          برای دیدن منو، اتصال اینترنت را بررسی کنید
          <br />و دوباره تلاش کنید.
        </p>
        <button type="button" onClick={retry}>
          تلاش دوباره
        </button>
        <span className="sr-only" role="status">
          اتصال برقرار نیست
        </span>
      </section>
    </main>
  );
}

const priceWidths = [62, 55, 65, 60, 58, 66];

export default function MenuSkeleton() {
  return (
    <main className="menu-skeleton" aria-label="در حال بارگذاری منو" aria-busy="true">
      <span className="sr-only" role="status">در حال بارگذاری منو</span>
      <div className="menu-skeleton-header"><span className="menu-skeleton-brand" /></div>
      <div className="menu-skeleton-categories" aria-hidden="true">
        {[67, 104, 104, 104].map((width, index) => <span key={index} style={{ width }} />)}
      </div>
      <div className="menu-skeleton-banner" aria-hidden="true" />
      <div className="menu-skeleton-grid" aria-hidden="true">
        {priceWidths.map((width, index) => (
          <div className="menu-skeleton-card" key={index}>
            <div className="menu-skeleton-photo" />
            <div className="menu-skeleton-title"><span /></div>
            <div className="menu-skeleton-card-bottom"><span className="menu-skeleton-action" /><span className="menu-skeleton-price" style={{ width }} /></div>
          </div>
        ))}
      </div>
      <div className="menu-skeleton-navigation" aria-hidden="true"><span /><span /></div>
    </main>
  );
}

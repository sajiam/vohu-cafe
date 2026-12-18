import RollingNumber from "@/components/shared/rolling-number";

export default function FavoritesSummary({
  totalCount,
  totalPrice,
}: {
  totalCount: number;
  totalPrice: number;
}) {
  return (
    <div className="favorites-summary" dir="rtl">
      <div>
        <span>تعداد آیتم‌ها:</span>
        <p dir="rtl">
          <RollingNumber value={totalCount} />
          <small>عدد</small>
        </p>
      </div>
      <div>
        <span>مبلغ کل:</span>
        <p dir="rtl">
          <RollingNumber value={totalPrice} />
          <small>تومان</small>
        </p>
      </div>
    </div>
  );
}

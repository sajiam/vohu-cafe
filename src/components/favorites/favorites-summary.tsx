import { useEnglishMenu } from "@/hooks/use-menu-language";
import RollingNumber from "@/components/shared/rolling-number";

export default function FavoritesSummary({
  totalCount,
  totalPrice,
}: {
  totalCount: number;
  totalPrice: number;
}) {
  const en = useEnglishMenu();
  return (
    <div className="favorites-summary" dir={en ? "ltr" : "rtl"}>
      <div>
        <span>{en ? "Items" : "تعداد آیتم‌ها:"}</span>
        <p dir={en ? "ltr" : "rtl"}>
          <RollingNumber value={totalCount} />
          <small>{en ? (totalCount === 1 ? "item" : "items") : "عدد"}</small>
        </p>
      </div>
      <div>
        <span>{en ? "Total" : "مبلغ کل:"}</span>
        <p dir={en ? "ltr" : "rtl"}>
          <RollingNumber value={totalPrice} />
          <small>{en ? "Toman" : "تومان"}</small>
        </p>
      </div>
    </div>
  );
}

import { useEnglishMenu } from "@/hooks/use-menu-language";
import { formatNumber } from "@/lib/format-number";
import Image from "next/image";

export default function SaveItemButton({
  quantity,
  available,
  onChange,
}: {
  quantity: number;
  available: boolean;
  onChange: (quantity: number) => void;
}) {
  const en = useEnglishMenu();
  const added = available && quantity > 0;
  return (
    <div
      className={`product-sheet-action${added ? " is-added" : ""}${!available ? " is-unavailable" : ""}`}
    >
      <button
        type="button"
        className="product-sheet-action-add"
        onClick={() => onChange(1)}
        disabled={!available || added}
        aria-hidden={added}
      >
        {en ? (available ? "Add to favorites" : "Unavailable") : (available ? "افزودن به علاقه‌مندی‌ها" : "ناموجود")}
      </button>
      <div
        className="product-sheet-action-controls"
        dir="ltr"
        aria-label={en ? "Saved quantity" : "تعداد ذخیره‌شده"}
        aria-hidden={!added}
      >
        <button
          type="button"
          onClick={() => onChange(quantity - 1)}
          disabled={!added}
          aria-label={en ? "Decrease quantity" : "کم کردن تعداد"}
        >
          <Image src="/figma/detail-stepper-minus.svg" alt="" width={24} height={24} unoptimized />
        </button>
        <span key={quantity} className="product-sheet-action-count">
          {formatNumber(quantity, en)}
        </span>
        <button
          type="button"
          onClick={() => onChange(quantity + 1)}
          disabled={!added}
          aria-label={en ? "Increase quantity" : "زیاد کردن تعداد"}
        >
          <Image src="/figma/detail-stepper-plus.svg" alt="" width={24} height={24} unoptimized />
        </button>
      </div>
    </div>
  );
}

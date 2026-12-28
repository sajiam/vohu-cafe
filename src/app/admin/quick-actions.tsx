import { useRef } from "react";
import { Icon } from "./item-form";
import "./quick-actions.css";

const actions = [
  ["banner", "image", "افزودن بنر"],
  ["category", "layers", "افزودن دسته‌بندی"],
  ["item", "coffee", "افزودن آیتم"],
] as const;

export function QuickActions({ select }: { select: (action: typeof actions[number][0]) => void }) {
  const menu = useRef<HTMLDialogElement>(null);
  const backgroundTap = useRef(false);
  const close = () => menu.current?.close();
  return <>
    <button className="item-add" aria-label="عملیات سریع" aria-haspopup="dialog"
      onClick={() => { backgroundTap.current = false; menu.current?.showModal(); }}><Icon name="add" /></button>
    <dialog ref={menu} className="quick-actions" aria-label="عملیات سریع"
      onTouchStart={event => {
        // Mobile browsers can redirect taps in the gaps to a nearby button.
        const point = event.touches[0];
        backgroundTap.current = document.elementFromPoint(point.clientX, point.clientY) === event.currentTarget;
      }}
      onTouchCancel={() => { backgroundTap.current = false; }}
      onClickCapture={event => {
        if (event.target === event.currentTarget || (event.detail && backgroundTap.current)) {
          event.stopPropagation();
          close();
        }
        backgroundTap.current = false;
      }}>
      {actions.map(([key, icon, label]) =>
        <button key={key} onClick={() => { close(); select(key); }}>
          <Icon name={icon} />{label}
        </button>
      )}
      <button className="quick-close" aria-label="بستن" onClick={close}><Icon name="add" /></button>
    </dialog>
  </>;
}


import { useEffect, useRef, useState } from "react";
import type { Catalog } from "@/lib/catalog";

async function post(body: Blob | string) {
  const response = await fetch("/api/admin", {
    method: "POST", body,
    headers: { "x-vohu-admin": "1", "Content-Type": typeof body === "string" ? "application/json" : body.type },
  });
  if (response.status === 409) throw Error("منو جای دیگری تغییر کرده. پیش از ویرایش دوباره صفحه را تازه کنید.");
  if (response.status === 401) throw Error("نشست مدیریت تمام شده. دوباره وارد شوید.");
  if (!response.ok) throw Error("ذخیره انجام نشد. اطلاعات و اتصال را بررسی کنید.");
  return response.json();
}

export function usePublish(draft: Catalog, preview: boolean) {
  const previous = useRef(draft);
  const revision = useRef(draft.revision);
  const uploads = useRef(new Map<string, string>());
  const pending = useRef<Promise<void>>(Promise.resolve());
  const [status, setStatus] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (preview || (previous.current === draft && !retry)) return;
    previous.current = draft;
    let active = true;
    async function upload<T extends { image: string }>(item: T) {
      if (!item.image.startsWith("data:image/")) return item;
      let image = uploads.current.get(item.image);
      if (!image) {
        const blob = await (await fetch(item.image)).blob();
        const result = await post(blob);
        image = String(result.image);
        uploads.current.set(item.image, image);
      }
      return { ...item, image };
    }
    const save = async () => {
      if (!active) return;
      setStatus("در حال ذخیره…");
      try {
        const products = await Promise.all(draft.products.map(upload));
        const banners = await Promise.all(draft.banners.map(upload));
        if (!active) return;
        const catalog = { ...draft, products, banners, revision: revision.current };
        await post(JSON.stringify({ action: "publish", catalog }));
        revision.current++;
        if (active) setStatus("");
      } catch (error) {
        if (active) setStatus(error instanceof Error ? error.message : "ذخیره انجام نشد.");
      }
    };
    // A newer snapshot must wait for the revision of any in-flight write.
    pending.current = pending.current.then(save);
    return () => { active = false; };
  }, [draft, preview, retry]);

  useEffect(() => {
    if (!status) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  return { status, retry: () => setRetry(n => n + 1) };
}

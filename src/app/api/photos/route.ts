import { cafe, database } from "@/lib/store";

export function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  const row = database().prepare("SELECT body FROM photos WHERE cafe=? AND id=?").get(cafe, id);
  if (!row) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(row.body as Uint8Array), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public,max-age=31536000,immutable" },
  });
}

import { get } from "@vercel/blob";
import { cafe, sql } from "@/lib/database";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return new Response(null, { status: 404 });
  const [row] = await sql`SELECT body FROM photos WHERE cafe=${cafe} AND id=${id}`;
  if (!row) return new Response(null, { status: 404 });
  const body = Buffer.from(row.body as Uint8Array);
  if (body.toString("ascii", 0, 8) === "https://") return Response.redirect(body.toString(), 302);
  if (body.toString("utf8", 0, 5) === "vohu/") {
    const photo = await get(body.toString(), { access: "private" });
    if (!photo || photo.statusCode !== 200) return new Response(null, { status: 404 });
    return new Response(photo.stream, {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public,max-age=31536000,immutable" },
    });
  }
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public,max-age=31536000,immutable" },
  });
}

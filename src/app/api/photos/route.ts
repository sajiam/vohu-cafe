import { cafe, sql } from "@/lib/database";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return new Response(null, { status: 404 });
  const [row] = await sql`SELECT body FROM photos WHERE cafe=${cafe} AND id=${id}`;
  if (!row) return new Response(null, { status: 404 });
  const body = Buffer.from(row.body as Uint8Array);
  if (body.toString("ascii", 0, 8) === "https://") return Response.redirect(body.toString(), 302);
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public,max-age=31536000,immutable" },
  });
}

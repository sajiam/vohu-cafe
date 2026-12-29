import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { cafe, sql } from "@/lib/database";
import { publish, readCatalog, weeklyViews } from "@/lib/store";

const cookie = "vohu-admin";
const lifetime = 8 * 3600;
const digest = (value: string) => createHash("sha256").update(value).digest();
function reply(status: number, body: unknown = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function session(req: NextRequest) {
  const token = req.cookies.get(cookie)?.value;
  const password = process.env.VOHU_ADMIN_PASSWORD;
  if (!token || !password) return;
  const hash = digest(password + process.env.VOHU_ADMIN_PIN + ":" + token).toString("hex");
  const [active] = await sql`SELECT 1 FROM sessions WHERE cafe=${cafe} AND token=${hash} AND expires>${Date.now()}`;
  if (active) return hash;
}

async function login(req: NextRequest, input: unknown) {
  const password = process.env.VOHU_ADMIN_PASSWORD;
  const pin = process.env.VOHU_ADMIN_PIN;
  if (!password || password.length < 16 || !pin || !/^\d{6}$/.test(pin)) return reply(503);
  const now = Date.now();
  await sql`DELETE FROM attempts WHERE since<${now - 300000}`;
  const [blocked] = await sql`SELECT 1 FROM attempts WHERE cafe=${cafe} AND failures>=10`;
  if (blocked) return reply(429);
  if (typeof input !== "string" || !timingSafeEqual(digest(input), digest(pin))) {
    await sql`INSERT INTO attempts VALUES (${cafe},${now},1)
      ON CONFLICT(cafe) DO UPDATE SET failures=attempts.failures+1`;
    return reply(401);
  }
  await sql`DELETE FROM attempts WHERE cafe=${cafe}`;
  await sql`DELETE FROM sessions WHERE expires<=${now}`;
  const token = randomBytes(32).toString("hex");
  const hash = digest(password + pin + ":" + token).toString("hex");
  await sql`INSERT INTO sessions VALUES (${cafe},${hash},${now + lifetime * 1000})`;
  const result = reply(200, await readCatalog());
  result.cookies.set(cookie, token, {
    httpOnly: true, sameSite: "strict", secure: req.nextUrl.protocol === "https:",
    path: "/api/admin", maxAge: lifetime,
  });
  return result;
}

export async function HEAD(req: NextRequest) {
  return new Response(null, {
    status: await session(req) ? 204 : 401,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(req: NextRequest) {
  if (!await session(req)) return reply(401);
  return reply(200, req.nextUrl.searchParams.has("views") ? await weeklyViews() : await readCatalog());
}

export async function POST(req: NextRequest) {
  if (req.headers.get("x-vohu-admin") !== "1" || req.headers.get("sec-fetch-site") === "cross-site")
    return reply(403);
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 5 * 1024 * 1024) return reply(413);
  if (req.headers.get("content-type") === "application/json") {
    const data = await req.json().catch(() => null);
    if (data?.action === "login") return login(req, data.password);
    const hash = await session(req);
    if (!hash) return reply(401);
    if (data?.action === "logout") {
      await sql`DELETE FROM sessions WHERE cafe=${cafe} AND token=${hash}`;
      const result = reply(200);
      result.cookies.set(cookie, "", { path: "/api/admin", maxAge: 0 });
      return result;
    }
    if (data?.action !== "publish") return reply(400);
    const status = await publish(data.catalog);
    return status === 200 ? reply(200, await readCatalog()) : reply(status);
  }
  if (!await session(req)) return reply(401);
  if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) return reply(503);
  const image = sharp(Buffer.from(await req.arrayBuffer()), { limitInputPixels: 25000000 });
  const info = await image.metadata().catch(() => null);
  if (!info || !["jpeg", "png", "webp"].includes(info.format)) return reply(415);
  const body = await image.rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 87 }).toBuffer().catch(() => null);
  if (!body) return reply(415);
  const id = randomUUID();
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`vohu/${id}.webp`, body, { access: "private", contentType: "image/webp" });
    await sql`INSERT INTO photos VALUES (${cafe},${id},${Buffer.from(blob.pathname)})`;
  } else {
    await sql`INSERT INTO photos VALUES (${cafe},${id},${body})`;
  }
  return reply(200, { image: "/api/photos?id=" + id });
}

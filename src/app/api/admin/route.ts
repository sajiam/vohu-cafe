import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { cafe, database, publish, readCatalog, temporaryStore, weeklyViews } from "@/lib/store";

const cookie = "vohu-admin";
const lifetime = 8 * 3600;
const digest = (value: string) => createHash("sha256").update(value).digest();
function reply(status: number, body: unknown = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function session(req: NextRequest) {
  const token = req.cookies.get(cookie)?.value;
  const password = process.env.VOHU_ADMIN_PASSWORD;
  if (!token || !password) return;
  const hash = digest(password + process.env.VOHU_ADMIN_PIN + ":" + token).toString("hex");
  if (database().prepare("SELECT 1 FROM sessions WHERE cafe=? AND token=? AND expires>?")
    .get(cafe, hash, Date.now())) return hash;
}

function login(req: NextRequest, input: unknown) {
  const password = process.env.VOHU_ADMIN_PASSWORD;
  const pin = process.env.VOHU_ADMIN_PIN;
  if (!password || password.length < 16 || !pin || !/^\d{6}$/.test(pin)) return reply(503);
  const db = database();
  const now = Date.now();
  db.prepare("DELETE FROM attempts WHERE since<?").run(now - 300000);
  if (db.prepare("SELECT 1 FROM attempts WHERE cafe=? AND failures>=10").get(cafe)) return reply(429);
  if (typeof input !== "string" || !timingSafeEqual(digest(input), digest(pin))) {
    db.prepare(`INSERT INTO attempts VALUES (?,?,1)
      ON CONFLICT(cafe) DO UPDATE SET failures=failures+1`).run(cafe, now);
    return reply(401);
  }
  db.prepare("DELETE FROM attempts WHERE cafe=?").run(cafe);
  db.prepare("DELETE FROM sessions WHERE expires<=?").run(now);
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions VALUES (?,?,?)")
    .run(cafe, digest(password + pin + ":" + token).toString("hex"), now + lifetime * 1000);
  const result = reply(200, readCatalog());
  result.cookies.set(cookie, token, {
    httpOnly: true, sameSite: "strict", secure: req.nextUrl.protocol === "https:",
    path: "/api/admin", maxAge: lifetime,
  });
  return result;
}

export function HEAD(req: NextRequest) {
  return new Response(null, {
    status: session(req) ? 204 : 401,
    headers: { "Cache-Control": "no-store" },
  });
}

export function GET(req: NextRequest) {
  if (!session(req)) return reply(401);
  return reply(200, req.nextUrl.searchParams.has("views") ? weeklyViews() : readCatalog());
}

export async function POST(req: NextRequest) {
  if (req.headers.get("x-vohu-admin") !== "1" || req.headers.get("sec-fetch-site") === "cross-site")
    return reply(403);
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 5 * 1024 * 1024) return reply(413);
  if (req.headers.get("content-type") === "application/json") {
    const data = await req.json().catch(() => null);
    if (data?.action === "login") return login(req, data.password);
    const hash = session(req);
    if (!hash) return reply(401);
    if (data?.action === "logout") {
      database().prepare("DELETE FROM sessions WHERE cafe=? AND token=?").run(cafe, hash);
      const result = reply(200);
      result.cookies.set(cookie, "", { path: "/api/admin", maxAge: 0 });
      return result;
    }
    if (data?.action !== "publish") return reply(400);
    if (temporaryStore) return reply(503);
    const status = publish(data.catalog);
    return status === 200 ? reply(200, readCatalog()) : reply(status);
  }
  if (!session(req)) return reply(401);
  if (temporaryStore) return reply(503);
  const image = sharp(Buffer.from(await req.arrayBuffer()), { limitInputPixels: 25000000 });
  const info = await image.metadata().catch(() => null);
  if (!info || !["jpeg", "png", "webp"].includes(info.format)) return reply(415);
  const body = await image.rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 87 }).toBuffer().catch(() => null);
  if (!body) return reply(415);
  const id = randomUUID();
  database().prepare("INSERT INTO photos VALUES (?,?,?)").run(cafe, id, body);
  return reply(200, { image: "/api/photos?id=" + id });
}

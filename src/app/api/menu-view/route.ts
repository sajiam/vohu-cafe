import { recordView } from "@/lib/store";

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return new Response(null, { status: 403 });
  }
  await recordView();
  return new Response(null, { status: 204 });
}

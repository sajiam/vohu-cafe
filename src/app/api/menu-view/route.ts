import { recordView } from "@/lib/store";

export function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return new Response(null, { status: 403 });
  }
  recordView();
  return new Response(null, { status: 204 });
}

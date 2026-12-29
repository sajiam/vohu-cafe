import { expect, test, vi } from "vitest";
import { GET } from "../../src/app/api/photos/route";

const { sql, get } = vi.hoisted(() => ({ sql: vi.fn(), get: vi.fn() }));
vi.mock("@/lib/database", () => ({ cafe: "vohu", sql }));
vi.mock("@vercel/blob", () => ({ get }));

test("only registered menu photos are streamed from the private store", async () => {
  const request = new Request("https://example.org/api/photos?id=abc");
  sql.mockResolvedValueOnce([]);
  expect((await GET(request)).status).toBe(404);
  expect(get).not.toHaveBeenCalled();
  sql.mockResolvedValueOnce([{ body: Buffer.from("vohu/abc.webp") }]);
  get.mockResolvedValueOnce({ statusCode: 200, stream: new Response("photo").body });
  const result = await GET(request);
  expect(get).toHaveBeenCalledWith("vohu/abc.webp", { access: "private" });
  expect(result.headers.get("content-type")).toBe("image/webp");
  expect(await result.text()).toBe("photo");
});

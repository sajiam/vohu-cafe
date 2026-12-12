export async function checkConnection(signal: AbortSignal): Promise<boolean> {
  const response = await fetch(`/api/connection?t=${Date.now()}`, {
    cache: "no-store",
    signal,
  });
  return response.ok && response.headers.get("X-Vohu-Connection") === "ok";
}

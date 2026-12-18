export async function checkConnection(signal: AbortSignal): Promise<boolean> {
  const response = await fetch(`/api/connection?t=${Date.now()}`, {
    cache: "no-store",
    signal,
  });
  return response.ok && response.headers.get("X-Vohu-Connection") === "ok";
}

export type StartupStatus = "loading" | "skeleton" | "ready" | "error";
const attemptMs = 3000;
const splashMs = 800;
const version = process.env.NEXT_PUBLIC_MENU_VERSION;

export function registerMenuCache() {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register(`/sw.js?v=${version}`, { updateViaCache: "none" })
    .catch(() => { /* Online use still works without offline storage. */ });
}

async function hasMenu() {
  if (!("caches" in window) || !navigator.serviceWorker?.controller) return false;
  return !!(await caches.match("/menu", { cacheName: `vohu-menu-${version}` }));
}

export function startConnectionCheck(update: (status: StartupStatus) => void, retry: boolean) {
  let finished = false;
  let ready = false;
  let canDisplay = retry;
  let controller = new AbortController();

  function stop() {
    finished = true;
    controller.abort();
    clearTimeout(splash);
    clearTimeout(second);
    clearTimeout(deadline);
  }

  function showMenu() {
    if (finished) return;
    ready = true;
    if (canDisplay) {
      stop();
      update("ready");
    }
  }

  function attempt() {
    const { signal } = controller;
    checkConnection(signal).then(ok => {
      if (ok && !signal.aborted) showMenu();
    }).catch(() => false);
    hasMenu().then(found => {
      if (found) showMenu();
    }).catch(() => false);
  }

  const splash = setTimeout(() => {
    canDisplay = true;
    if (ready) showMenu();
  }, splashMs);
  const second = setTimeout(() => {
    controller.abort();
    controller = new AbortController();
    update("skeleton");
    attempt();
  }, attemptMs);
  const deadline = setTimeout(() => {
    stop();
    update("error");
  }, 2 * attemptMs);
  attempt();
  return stop;
}

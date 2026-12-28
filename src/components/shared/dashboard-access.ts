// This only controls the shortcut. The admin API still checks the session.
const key = "vohu-dashboard-visited";
let visited = false;

export function rememberDashboard() {
  visited = true;
  try {
    localStorage.setItem(key, "1");
  } catch {
    // Keep the shortcut for this tab when storage is disabled.
  }
}

export function hasVisitedDashboard() {
  try {
    return visited || localStorage.getItem(key) === "1";
  } catch {
    return visited;
  }
}

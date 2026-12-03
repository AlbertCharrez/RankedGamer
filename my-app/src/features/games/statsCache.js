// Shared helpers for the CS2 and Marvel Rivals profile stats:
// saved copies in the browser (so a page reload doesn't refetch) and the 5-minute refresh cooldown.

const PREFIX = "rg-";
export const FIVE_MIN = 5 * 60 * 1000;

export function readStore(key, maxAgeMs = Infinity) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    return Date.now() - saved.time < maxAgeMs ? saved : null; // { time, value }
  } catch {
    return null;
  }
}

export function writeStore(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ time: Date.now(), value }));
  } catch {
    // storage full or blocked; the page still works, it just refetches next time
  }
}

export function removeStore(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}

// when something was last saved (or null)
export function lastSavedAt(key) {
  const time = readStore(key)?.time;
  return time ? new Date(time) : null;
}

// ---------- refresh cooldown (survives page reloads) ----------
export function refreshAvailableAt(key) {
  return (readStore(`refreshed-${key}`)?.time ?? 0) + FIVE_MIN;
}

// forget the saved data for `key` and start its 5-minute cooldown
export function clearAndCooldown(key) {
  removeStore(key);
  writeStore(`refreshed-${key}`, true);
}

// seconds, milliseconds or an ISO date -> Date (or null)
export function toDate(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  if (Number.isFinite(n)) return new Date(n > 1e12 ? n : n * 1000);
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? new Date(parsed) : null;
}

export const formatDate = (date) =>
  date ? date.toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";

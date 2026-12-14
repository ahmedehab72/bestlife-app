/** Local date as "YYYY-MM-DD" (not UTC, so "today" matches the user's clock). */
export function toDateKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function addDays(d: Date, days: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** RFC 4122 v4 UUID (matches the uuid ids in the database). */
export function uid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/** "12 Dec" or "12 Dec 2025" (year only when it isn't this year). */
export function formatShortDate(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const label = date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return y === new Date().getFullYear() ? label : `${label} ${y}`;
}

/** Whole days from `key` to today (0 = today). */
export function daysSince(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  const start = new Date(y, m - 1, d).getTime();
  const today = new Date();
  return Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() - start) / 86400000);
}

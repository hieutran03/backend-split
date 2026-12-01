/** "2026-12-01 14:03:22" in the browser's time zone; ISO strings come from the backend. */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

/**
 * "just now", "5 min ago", "3 h ago", "2 d ago", then the date. A time slightly in
 * the future (clock skew, seeded rows) reads "in 2 min" instead of a negative age.
 */
export function formatRelative(
  iso: string | null | undefined,
  now: number,
): string {
  if (!iso) return '';
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return iso;
  const diff = now - time;
  const seconds = Math.round(Math.abs(diff) / 1000);
  if (seconds < 45) return 'just now';
  const say = (n: number, unit: string) =>
    diff >= 0 ? `${n} ${unit} ago` : `in ${n} ${unit}`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return say(minutes, 'min');
  const hours = Math.round(minutes / 60);
  if (hours < 24) return say(hours, 'h');
  const days = Math.round(hours / 24);
  if (days < 7) return say(days, 'd');
  return formatDateTime(iso).slice(0, 10);
}

/** "820 ms", "8.14 s", "12.3 s". */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)} s`;
}

export function shortId(id: string): string {
  return id.slice(0, 8);
}

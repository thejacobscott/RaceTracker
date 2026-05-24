import type { Discipline } from './db';

const MS_PER_DAY = 86_400_000;

/** seconds → "H:MM:SS" if >=1h, "M:SS" otherwise. */
export function fmtDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

/** seconds → "Hh MMm" (no seconds), for hourly totals. */
export function fmtHours(seconds: number): string {
  const h = seconds / 3600;
  if (h >= 10) return `${h.toFixed(0)}h`;
  if (h >= 1) return `${h.toFixed(1)}h`;
  const m = Math.round(seconds / 60);
  return `${m}m`;
}

/** swim meters formatted with thousands separator, others as miles to 1 decimal. */
export function fmtDistance(type: Discipline, value: number): string {
  if (type === 'swim') {
    return `${Math.round(value).toLocaleString()} m`;
  }
  return `${value.toFixed(1)} mi`;
}

/** swim unit short — "m" or "mi". */
export function distanceUnit(type: Discipline): string {
  return type === 'swim' ? 'm' : 'mi';
}

/** YYYY-MM-DD → "May 22". */
export function fmtDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** YYYY-MM-DD → "Fri" (weekday short). */
export function fmtWeekday(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

/** YYYY-MM-DD → "Mar 15, 2027". */
export function fmtDateLong(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** "today" / "yesterday" / "3 days ago" / "2 weeks ago". */
export function fmtDaysAgo(dateStr: string, today: Date = new Date()): string {
  const target = new Date(dateStr + 'T00:00:00');
  const todayMidnight = new Date(today);
  todayMidnight.setHours(0, 0, 0, 0);
  const diff = Math.round((todayMidnight.getTime() - target.getTime()) / MS_PER_DAY);

  if (diff === 0) return 'today';
  if (diff === 1) return 'yesterday';
  if (diff < 7) return `${diff} days ago`;
  if (diff < 14) return '1 week ago';
  if (diff < 60) return `${Math.floor(diff / 7)} weeks ago`;
  return fmtDate(dateStr);
}

/** Pace per mile (run/bike) given distance + duration. Returns "M:SS / mi" or "—". */
export function fmtPacePerMile(distanceMiles: number, durationSeconds: number): string {
  if (distanceMiles <= 0 || durationSeconds <= 0) return '—';
  return `${fmtDuration(durationSeconds / distanceMiles)}/mi`;
}

/** Swim pace per 100m. */
export function fmtSwimPace(meters: number, durationSeconds: number): string {
  if (meters <= 0 || durationSeconds <= 0) return '—';
  const secondsPer100 = (durationSeconds / meters) * 100;
  return `${fmtDuration(secondsPer100)}/100m`;
}

/** Start of the Monday of the week containing `date`. */
export function startOfWeek(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const offset = day === 0 ? -6 : 1 - day; // Mon = anchor
  d.setDate(d.getDate() + offset);
  return d;
}

/** YYYY-MM-DD from a Date. */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/* ---------- target / pace helpers ---------- */

/** Official Ironman 70.3 leg distances. */
export const IM703 = {
  swimMeters: 1900,
  bikeMiles: 56,
  runMiles: 13.1,
} as const;

/** Parse "H:MM" or "H:MM:SS" into total minutes (decimal). Returns 0 if unparsable. */
export function parseTargetMinutes(s: string | undefined): number {
  if (!s) return 0;
  const parts = s.trim().split(':');
  if (parts.length < 2 || parts.length > 3) return 0;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 2) return nums[0] * 60 + nums[1];
  return nums[0] * 60 + nums[1] + nums[2] / 60;
}

/** Swim pace per 100m as "M:SS/100m" given total swim time string. */
export function paceSwimPer100(targetSwim: string): string {
  const mins = parseTargetMinutes(targetSwim);
  if (mins <= 0) return '—';
  const secPer100 = (mins * 60 / IM703.swimMeters) * 100;
  return `${fmtDuration(secPer100)}/100m`;
}

/** Bike speed as "XX.X mph" given total bike time string. */
export function paceBikeMph(targetBike: string): string {
  const mins = parseTargetMinutes(targetBike);
  if (mins <= 0) return '—';
  const mph = IM703.bikeMiles / (mins / 60);
  return `${mph.toFixed(1)} mph`;
}

/** Run pace as "M:SS/mi" given total run time string. */
export function paceRunPerMile(targetRun: string): string {
  const mins = parseTargetMinutes(targetRun);
  if (mins <= 0) return '—';
  const secPerMile = (mins * 60) / IM703.runMiles;
  return `${fmtDuration(secPerMile)}/mi`;
}

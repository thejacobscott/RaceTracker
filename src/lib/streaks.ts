import type { Session } from './db';

const SATURDAY_LONG_RIDE_MI = 25;

export type StreakKey = 'weekly_training' | 'swim_discipline' | 'saturday_long_ride';

export interface StreakResult {
  key: StreakKey;
  label: string;
  detail: string;
  current: number;
  best: number;
  unit: string;
}

function startOfWeekDate(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const offset = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + offset);
  return d;
}

function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Build a sorted list of week-start ISO strings, one per week from the earliest
 * session through this week (inclusive). Useful for walking week-by-week.
 */
function weekRange(sessions: Session[], today: Date): string[] {
  if (sessions.length === 0) return [];
  const earliest = sessions.map((s) => s.date).sort()[0];
  const firstMon = startOfWeekDate(new Date(earliest + 'T00:00:00'));
  const lastMon = startOfWeekDate(today);
  const weeks: string[] = [];
  for (let d = new Date(firstMon); d <= lastMon; d.setDate(d.getDate() + 7)) {
    weeks.push(isoDate(d));
  }
  return weeks;
}

/** Count sessions in each week that match predicate. Returns Map<weekStart, count>. */
function countPerWeek(
  sessions: Session[],
  predicate: (s: Session) => boolean = () => true,
): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessions) {
    if (!predicate(s)) continue;
    const monday = startOfWeekDate(new Date(s.date + 'T00:00:00'));
    const key = isoDate(monday);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return map;
}

/** Longest run + current run (from the end backwards) of consecutive truthy values. */
function consecutiveRuns(values: boolean[]): { best: number; current: number } {
  let best = 0;
  let run = 0;
  for (const v of values) {
    if (v) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  // current = trailing run, walk from the end
  let current = 0;
  for (let i = values.length - 1; i >= 0; i--) {
    if (values[i]) current += 1;
    else break;
  }
  return { best, current };
}

function weeklyStreak(
  sessions: Session[],
  today: Date,
  minPerWeek: number,
  predicate?: (s: Session) => boolean,
): { current: number; best: number } {
  const counts = countPerWeek(sessions, predicate);
  const weeks = weekRange(sessions, today);
  const flags = weeks.map((w) => (counts.get(w) ?? 0) >= minPerWeek);
  return consecutiveRuns(flags);
}

/* ---------- Saturday long ride ---------- */

function saturdayLongRideStreak(
  sessions: Session[],
  today: Date,
): { current: number; best: number } {
  if (sessions.length === 0) return { current: 0, best: 0 };
  const earliest = sessions.map((s) => s.date).sort()[0];
  // Walk Saturday-by-Saturday from the earliest through the latest Saturday <= today
  const startDate = new Date(earliest + 'T00:00:00');
  const firstSat = new Date(startDate);
  while (firstSat.getDay() !== 6) firstSat.setDate(firstSat.getDate() + 1);

  const lastSat = new Date(today);
  while (lastSat.getDay() !== 6) lastSat.setDate(lastSat.getDate() - 1);

  const flags: boolean[] = [];
  for (let d = new Date(firstSat); d <= lastSat; d.setDate(d.getDate() + 7)) {
    const iso = isoDate(d);
    const hit = sessions.some((s) => {
      if (s.date !== iso) return false;
      if (s.type === 'bike' && s.distance >= SATURDAY_LONG_RIDE_MI) return true;
      if (s.type === 'brick' && s.brickDetails && s.brickDetails.bikeDistance >= SATURDAY_LONG_RIDE_MI) return true;
      return false;
    });
    flags.push(hit);
  }
  return consecutiveRuns(flags);
}

export function computeStreaks(sessions: Session[], today: Date = new Date()): StreakResult[] {
  const weekly = weeklyStreak(sessions, today, 3);
  const swim = weeklyStreak(sessions, today, 2, (s) => s.type === 'swim');
  const sat = saturdayLongRideStreak(sessions, today);

  return [
    {
      key: 'weekly_training',
      label: 'Weekly training',
      detail: '3+ sessions per week',
      ...weekly,
      unit: 'weeks',
    },
    {
      key: 'swim_discipline',
      label: 'Swim discipline',
      detail: '2+ swims per week — the critical one',
      ...swim,
      unit: 'weeks',
    },
    {
      key: 'saturday_long_ride',
      label: 'Saturday long ride',
      detail: `consecutive Saturdays with a ${SATURDAY_LONG_RIDE_MI}+ mi ride`,
      ...sat,
      unit: 'sats',
    },
  ];
}

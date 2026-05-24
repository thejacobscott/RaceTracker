import type { Session } from './db';
import { fmtDuration } from './fmt';

export type PRCategory =
  | 'longest_swim_m'
  | 'longest_bike_mi'
  | 'longest_run_mi'
  | 'longest_brick_mi'
  | 'fastest_run_mile'
  | 'biggest_week_hours'
  | 'longest_streak_days'
  | 'longest_open_water_m';

export interface PRRecord {
  category: PRCategory;
  label: string;
  value: number;
  unit: string;
  formatted: string;
  date?: string;
  sessionId?: string;
}

const META: Record<
  PRCategory,
  { label: string; unit: string; format: (v: number) => string }
> = {
  longest_swim_m:       { label: 'longest swim',          unit: 'm',    format: (v) => `${Math.round(v).toLocaleString()} m` },
  longest_bike_mi:      { label: 'longest bike',          unit: 'mi',   format: (v) => `${v.toFixed(1)} mi` },
  longest_run_mi:       { label: 'longest run',           unit: 'mi',   format: (v) => `${v.toFixed(1)} mi` },
  longest_brick_mi:     { label: 'longest brick',         unit: 'mi',   format: (v) => `${v.toFixed(1)} mi` },
  fastest_run_mile:     { label: 'fastest mile',          unit: 'pace', format: (v) => `${fmtDuration(v)}/mi` },
  biggest_week_hours:   { label: 'biggest week',          unit: 'hr',   format: (v) => `${v.toFixed(1)}h` },
  longest_streak_days:  { label: 'longest streak',        unit: 'd',    format: (v) => `${Math.round(v)} days` },
  longest_open_water_m: { label: 'longest open water',    unit: 'm',    format: (v) => `${Math.round(v).toLocaleString()} m` },
};

const MS_PER_DAY = 86_400_000;

function longestOf(
  sessions: Session[],
  predicate: (s: Session) => boolean,
  valueOf: (s: Session) => number,
): { value: number; date?: string; sessionId?: string } {
  let best = { value: 0, date: undefined as string | undefined, sessionId: undefined as string | undefined };
  for (const s of sessions) {
    if (!predicate(s)) continue;
    const v = valueOf(s);
    if (v > best.value) {
      best = { value: v, date: s.date, sessionId: s.id };
    }
  }
  return best;
}

function fastestRunMile(sessions: Session[]) {
  let best = { value: 0, date: undefined as string | undefined, sessionId: undefined as string | undefined };
  for (const s of sessions) {
    if (s.type !== 'run' || s.distance < 1 || s.duration <= 0) continue;
    const pace = s.duration / s.distance; // seconds per mile
    if (pace > 0 && (best.value === 0 || pace < best.value)) {
      best = { value: pace, date: s.date, sessionId: s.id };
    }
  }
  return best;
}

function biggestWeekHours(sessions: Session[]) {
  if (sessions.length === 0) return { value: 0 };
  const byWeek = new Map<string, { hours: number; weekStart: string }>();
  for (const s of sessions) {
    const d = new Date(s.date + 'T00:00:00');
    const day = d.getDay();
    const offset = day === 0 ? -6 : 1 - day;
    const monday = new Date(d);
    monday.setDate(d.getDate() + offset);
    const monStr = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
    const cur = byWeek.get(monStr) ?? { hours: 0, weekStart: monStr };
    cur.hours += s.duration / 3600;
    byWeek.set(monStr, cur);
  }
  let best = { value: 0, date: undefined as string | undefined };
  for (const w of byWeek.values()) {
    if (w.hours > best.value) best = { value: w.hours, date: w.weekStart };
  }
  return best;
}

function longestStreakDays(sessions: Session[]) {
  if (sessions.length === 0) return { value: 0 };
  const dates = Array.from(new Set(sessions.map((s) => s.date))).sort();
  let longest = { value: 0, date: undefined as string | undefined };
  let currentRun = 1;
  let runEnd = dates[0];
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1] + 'T00:00:00');
    const cur = new Date(dates[i] + 'T00:00:00');
    const diff = Math.round((cur.getTime() - prev.getTime()) / MS_PER_DAY);
    if (diff === 1) {
      currentRun += 1;
      runEnd = dates[i];
    } else {
      if (currentRun > longest.value) longest = { value: currentRun, date: runEnd };
      currentRun = 1;
      runEnd = dates[i];
    }
  }
  if (currentRun > longest.value) longest = { value: currentRun, date: runEnd };
  return longest;
}

export function detectPRs(sessions: Session[]): PRRecord[] {
  const longestSwim = longestOf(sessions, (s) => s.type === 'swim', (s) => s.distance);
  const longestBike = longestOf(sessions, (s) => s.type === 'bike', (s) => s.distance);
  const longestRun  = longestOf(sessions, (s) => s.type === 'run',  (s) => s.distance);
  const longestBrick = longestOf(sessions, (s) => s.type === 'brick', (s) => s.distance);
  const fastestMile = fastestRunMile(sessions);
  const biggestWeek = biggestWeekHours(sessions);
  const longestStreak = longestStreakDays(sessions);
  const longestOpenWater = longestOf(
    sessions,
    (s) => s.type === 'swim' && s.isOpenWater === true,
    (s) => s.distance,
  );

  const all: Array<{ category: PRCategory; best: { value: number; date?: string; sessionId?: string } }> = [
    { category: 'longest_swim_m',       best: longestSwim },
    { category: 'longest_bike_mi',      best: longestBike },
    { category: 'longest_run_mi',       best: longestRun },
    { category: 'longest_brick_mi',     best: longestBrick },
    { category: 'fastest_run_mile',     best: fastestMile },
    { category: 'biggest_week_hours',   best: biggestWeek },
    { category: 'longest_streak_days',  best: longestStreak },
    { category: 'longest_open_water_m', best: longestOpenWater },
  ];

  return all.map(({ category, best }) => {
    const meta = META[category];
    return {
      category,
      label: meta.label,
      value: best.value,
      unit: meta.unit,
      formatted: best.value > 0 ? meta.format(best.value) : '—',
      date: best.date,
      sessionId: best.sessionId,
    };
  });
}

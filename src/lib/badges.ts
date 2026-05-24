import type { GearItem, Session, Settings } from './db';
import { parseTargetMinutes } from './fmt';

export interface BadgeContext {
  sessions: Session[];
  gear: GearItem[];
  settings: Settings | null;
  /** Current readiness score 0–100, precomputed by the page. */
  readinessScore: number;
  /** Projected race finish in seconds, precomputed by the page. */
  projectedSeconds: number;
}

export interface BadgeDef {
  id: string;
  name: string;
  /** Shown beneath the name when earned ("first swim · open water" etc.). */
  earnedLede: string;
  /** Shown when locked — explains what to do to earn it. */
  hint: string;
  criteria: (ctx: BadgeContext) => { earned: boolean; sessionId?: string };
}

const MS_PER_DAY = 86_400_000;

/* ---------- helpers ---------- */

function findFirst<T>(items: T[], predicate: (t: T) => boolean): T | undefined {
  return items.find(predicate);
}

function calendarMonthHours(sessions: Session[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const s of sessions) {
    const key = s.date.slice(0, 7); // YYYY-MM
    m.set(key, (m.get(key) ?? 0) + s.duration / 3600);
  }
  return m;
}

function weeksMeeting(sessions: Session[], minSessions: number): string[] {
  const byWeek = new Map<string, Session[]>();
  for (const s of sessions) {
    const d = new Date(s.date + 'T00:00:00');
    const day = d.getDay();
    const offset = day === 0 ? -6 : 1 - day;
    const monday = new Date(d);
    monday.setDate(d.getDate() + offset);
    const key = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
    if (!byWeek.has(key)) byWeek.set(key, []);
    byWeek.get(key)!.push(s);
  }
  return Array.from(byWeek.entries())
    .filter(([, list]) => list.length >= minSessions)
    .map(([key]) => key)
    .sort();
}

function longestConsecutiveWeeks(weeks: string[]): number {
  if (weeks.length === 0) return 0;
  let longest = 1;
  let current = 1;
  for (let i = 1; i < weeks.length; i++) {
    const prev = new Date(weeks[i - 1] + 'T00:00:00');
    const cur = new Date(weeks[i] + 'T00:00:00');
    const diffDays = Math.round((cur.getTime() - prev.getTime()) / MS_PER_DAY);
    if (diffDays === 7) {
      current += 1;
      if (current > longest) longest = current;
    } else {
      current = 1;
    }
  }
  return longest;
}

/* ---------- badge definitions ---------- */

export const BADGES: BadgeDef[] = [
  {
    id: 'first_lap',
    name: 'First Lap',
    earnedLede: 'first swim logged',
    hint: 'log any swim session',
    criteria: ({ sessions }) => {
      const s = findFirst(sessions, (s) => s.type === 'swim');
      return { earned: !!s, sessionId: s?.id };
    },
  },
  {
    id: 'pool_lung',
    name: 'Pool Lung',
    earnedLede: '1,500 m continuous swim',
    hint: 'log a swim of 1,500 m',
    criteria: ({ sessions }) => {
      const s = findFirst(sessions, (s) => s.type === 'swim' && s.distance >= 1500);
      return { earned: !!s, sessionId: s?.id };
    },
  },
  {
    id: 'iron_lungs',
    name: 'Iron Lungs',
    earnedLede: '2,000 m continuous swim',
    hint: 'log a swim of 2,000 m',
    criteria: ({ sessions }) => {
      const s = findFirst(sessions, (s) => s.type === 'swim' && s.distance >= 2000);
      return { earned: !!s, sessionId: s?.id };
    },
  },
  {
    id: 'salt_sky',
    name: 'Salt & Sky',
    earnedLede: 'first open-water swim',
    hint: 'log an open-water swim',
    criteria: ({ sessions }) => {
      const s = findFirst(sessions, (s) => s.type === 'swim' && s.isOpenWater === true);
      return { earned: !!s, sessionId: s?.id };
    },
  },
  {
    id: 'saddle_time',
    name: 'Saddle Time',
    earnedLede: '40-mile outdoor ride',
    hint: 'log a bike ride of 40 mi',
    criteria: ({ sessions }) => {
      const s = findFirst(sessions, (s) => s.type === 'bike' && s.distance >= 40);
      return { earned: !!s, sessionId: s?.id };
    },
  },
  {
    id: 'long_hauler',
    name: 'Long Hauler',
    earnedLede: '60-mile ride',
    hint: 'log a bike ride of 60 mi',
    criteria: ({ sessions }) => {
      const s = findFirst(sessions, (s) => s.type === 'bike' && s.distance >= 60);
      return { earned: !!s, sessionId: s?.id };
    },
  },
  {
    id: 'brick_layer',
    name: 'Brick Layer',
    earnedLede: 'first brick workout',
    hint: 'log a brick session',
    criteria: ({ sessions }) => {
      const s = findFirst(sessions, (s) => s.type === 'brick');
      return { earned: !!s, sessionId: s?.id };
    },
  },
  {
    id: 'brick_mason',
    name: 'Brick Mason',
    earnedLede: '10 bricks logged',
    hint: 'log 10 brick sessions',
    criteria: ({ sessions }) => {
      const bricks = sessions.filter((s) => s.type === 'brick');
      return {
        earned: bricks.length >= 10,
        sessionId: bricks.length >= 10 ? bricks[9].id : undefined,
      };
    },
  },
  {
    id: 'half_done',
    name: 'Half Done',
    earnedLede: 'first 13.1-mile run',
    hint: 'log a run of 13.1 mi',
    criteria: ({ sessions }) => {
      const s = findFirst(sessions, (s) => s.type === 'run' && s.distance >= 13.1);
      return { earned: !!s, sessionId: s?.id };
    },
  },
  {
    id: 'engine_built',
    name: 'Engine Built',
    earnedLede: '16+ training hours in a month',
    hint: 'hit 16 training hours in any calendar month',
    criteria: ({ sessions }) => {
      const months = calendarMonthHours(sessions);
      for (const [, hours] of months) {
        if (hours >= 16) return { earned: true };
      }
      return { earned: false };
    },
  },
  {
    id: 'disciplined',
    name: 'Disciplined',
    earnedLede: '4 straight weeks with 2+ swims',
    hint: '4 consecutive weeks of ≥2 swims',
    criteria: ({ sessions }) => {
      const weeks = weeksMeeting(
        sessions.filter((s) => s.type === 'swim'),
        2,
      );
      return { earned: longestConsecutiveWeeks(weeks) >= 4 };
    },
  },
  {
    id: 'iron_habit',
    name: 'Iron Habit',
    earnedLede: '12 straight weeks with 3+ sessions',
    hint: '12 consecutive weeks of ≥3 sessions',
    criteria: ({ sessions }) => {
      const weeks = weeksMeeting(sessions, 3);
      return { earned: longestConsecutiveWeeks(weeks) >= 12 };
    },
  },
  {
    id: 'ready_to_race',
    name: 'Ready to Race',
    earnedLede: 'readiness score ≥ 90',
    hint: 'reach a readiness score of 90',
    criteria: ({ readinessScore }) => ({ earned: readinessScore >= 90 }),
  },
  {
    id: 'brick_of_bricks',
    name: 'Brick of Bricks',
    earnedLede: '50+ mile brick',
    hint: 'log a brick of 50+ miles total',
    criteria: ({ sessions }) => {
      const s = findFirst(
        sessions,
        (s) => s.type === 'brick' && (s.brickDetails ? s.brickDetails.bikeDistance + s.brickDetails.runDistance : s.distance) >= 50,
      );
      return { earned: !!s, sessionId: s?.id };
    },
  },
  {
    id: 'on_standard',
    name: 'On Standard',
    earnedLede: 'projected finish meets target',
    hint: 'project a finish at or under your target',
    criteria: ({ projectedSeconds, settings }) => {
      if (!settings || projectedSeconds <= 0) return { earned: false };
      const targetSec = parseTargetMinutes(settings.targetFinish) * 60;
      if (targetSec <= 0) return { earned: false };
      return { earned: projectedSeconds <= targetSec };
    },
  },
];

import type { Session } from './db';
import type { PhaseName } from './phase';

interface PhaseTargets {
  weeklyHours: number;
  longSwim: number;   // meters
  longBike: number;   // miles
  longRun: number;    // miles
  bricks: number;     // cumulative bricks expected by end of phase
}

const TARGETS: Record<PhaseName, PhaseTargets> = {
  Foundation: { weeklyHours: 6,  longSwim: 1500, longBike: 30, longRun: 8,  bricks: 0  },
  Build:      { weeklyHours: 8,  longSwim: 2000, longBike: 50, longRun: 10, bricks: 8  },
  Peak:       { weeklyHours: 10, longSwim: 2500, longBike: 60, longRun: 12, bricks: 18 },
  Taper:      { weeklyHours: 5,  longSwim: 2000, longBike: 40, longRun: 8,  bricks: 22 },
};

const MS_PER_DAY = 86_400_000;

export interface ReadinessBreakdown {
  volume: number;   // 0–100
  swim: number;
  bike: number;
  run: number;
  bricks: number;
  recency: number;
}

export interface ReadinessResult {
  score: number;
  components: ReadinessBreakdown;
  caption: string;
}

function isoToday(today: Date): string {
  return today.toISOString().slice(0, 10);
}

function isoNDaysAgo(today: Date, n: number): string {
  return new Date(today.getTime() - n * MS_PER_DAY).toISOString().slice(0, 10);
}

function last4WeeksAvgHours(sessions: Session[], today: Date): number {
  const cutoff = isoNDaysAgo(today, 28);
  const totalSeconds = sessions
    .filter((s) => s.date >= cutoff && s.date <= isoToday(today))
    .reduce((sum, s) => sum + s.duration, 0);
  return totalSeconds / 3600 / 4;
}

function longestRecent(
  type: Session['type'],
  sessions: Session[],
  days: number,
  today: Date,
): number {
  const cutoff = isoNDaysAgo(today, days);
  return sessions
    .filter((s) => s.type === type && s.date >= cutoff)
    .reduce((max, s) => Math.max(max, s.distance), 0);
}

function countBricks(sessions: Session[]): number {
  return sessions.filter((s) => s.type === 'brick').length;
}

function recencyScore(sessions: Session[], today: Date): number {
  if (sessions.length === 0) return 0;
  const mostRecent = sessions
    .map((s) => s.date)
    .reduce((max, d) => (d > max ? d : max), '0000-00-00');
  const days = Math.round(
    (today.getTime() - new Date(mostRecent + 'T00:00:00').getTime()) / MS_PER_DAY,
  );
  if (days <= 5) return 100;
  if (days >= 14) return 0;
  return Math.round((100 * (14 - days)) / (14 - 5));
}

function captionFor(score: number, phase: PhaseName): string {
  if (phase === 'Taper') {
    if (score >= 90) return 'tapered well — trust the work';
    return 'easing into race day';
  }
  if (score >= 90) return 'race-ready';
  if (score >= 75) return 'on track';
  if (score >= 60) return 'building well';
  if (score >= 40) return 'behind the plan, room to recover';
  if (score >= 20) return 'just getting started';
  return 'set a race, log a session';
}

/**
 * Compute the 0–100 readiness score. Six weighted sub-scores; Taper floored at 75.
 * Weights per the brief: vol .20, swim .20, bike .20, run .15, bricks .15, recency .10.
 */
export function computeReadiness(
  sessions: Session[],
  phase: PhaseName,
  today: Date = new Date(),
): ReadinessResult {
  // Empty-state: nothing logged yet, all bars at zero. Avoids the "100 because no
  // bricks are expected in Foundation" foot-gun for a first-use Dashboard.
  if (sessions.length === 0) {
    return {
      score: 0,
      components: { volume: 0, swim: 0, bike: 0, run: 0, bricks: 0, recency: 0 },
      caption: 'set a race, log a session',
    };
  }

  const targets = TARGETS[phase];

  const volume = Math.min(100, (last4WeeksAvgHours(sessions, today) / targets.weeklyHours) * 100);
  const swim = Math.min(100, (longestRecent('swim', sessions, 28, today) / targets.longSwim) * 100);
  const bike = Math.min(100, (longestRecent('bike', sessions, 28, today) / targets.longBike) * 100);
  const run = Math.min(100, (longestRecent('run', sessions, 28, today) / targets.longRun) * 100);
  const bricks =
    targets.bricks > 0
      ? Math.min(100, (countBricks(sessions) / targets.bricks) * 100)
      : 100;
  const recency = recencyScore(sessions, today);

  const raw = Math.round(
    0.20 * volume + 0.20 * swim + 0.20 * bike + 0.15 * run + 0.15 * bricks + 0.10 * recency,
  );

  const score = phase === 'Taper' ? Math.max(75, raw) : raw;

  return {
    score,
    components: {
      volume: Math.round(volume),
      swim: Math.round(swim),
      bike: Math.round(bike),
      run: Math.round(run),
      bricks: Math.round(bricks),
      recency: Math.round(recency),
    },
    caption: captionFor(score, phase),
  };
}

export { TARGETS };

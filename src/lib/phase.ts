export type PhaseName = 'Foundation' | 'Build' | 'Peak' | 'Taper';

export const PHASE_ORDER: PhaseName[] = ['Foundation', 'Build', 'Peak', 'Taper'];

const TAPER_DAYS = 21;
const MS_PER_DAY = 86_400_000;

export interface Phase {
  name: PhaseName;
  start: string; // YYYY-MM-DD (inclusive)
  end: string;   // YYYY-MM-DD (exclusive — next phase begins here)
}

export interface PhaseProgress {
  phase: Phase;
  index: number;        // 0..3
  pctThrough: number;   // 0–100, current phase only
  daysIn: number;
  daysOf: number;
  state: 'pre-plan' | 'in-phase' | 'post-race';
}

function dateOnly(s: string): Date {
  return new Date(s + 'T00:00:00');
}

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, days: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + days);
  return r;
}

function diffDays(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / MS_PER_DAY);
}

/**
 * Split planStart → raceDate into four phases.
 * Last 21 days = Taper. Remaining days split into three equal Foundation/Build/Peak windows.
 */
export function computePhases(planStart: string, raceDate: string): Phase[] {
  const start = dateOnly(planStart);
  const race = dateOnly(raceDate);
  const totalDays = Math.max(0, diffDays(start, race));
  const preTaperDays = Math.max(0, totalDays - TAPER_DAYS);
  const third = Math.floor(preTaperDays / 3);

  const foundationEnd = addDays(start, third);
  const buildEnd = addDays(start, third * 2);
  const peakEnd = addDays(start, preTaperDays);

  return [
    { name: 'Foundation', start: toISODate(start),          end: toISODate(foundationEnd) },
    { name: 'Build',      start: toISODate(foundationEnd),  end: toISODate(buildEnd)      },
    { name: 'Peak',       start: toISODate(buildEnd),       end: toISODate(peakEnd)       },
    { name: 'Taper',      start: toISODate(peakEnd),        end: toISODate(race)          },
  ];
}

/** Find the current phase and progress through it. */
export function currentPhase(phases: Phase[], today: Date = new Date()): PhaseProgress {
  const todayStr = toISODate(today);

  if (todayStr < phases[0].start) {
    return { phase: phases[0], index: 0, pctThrough: 0, daysIn: 0, daysOf: 0, state: 'pre-plan' };
  }

  for (let i = 0; i < phases.length; i++) {
    const p = phases[i];
    if (todayStr >= p.start && todayStr < p.end) {
      const startD = dateOnly(p.start);
      const endD = dateOnly(p.end);
      const daysOf = Math.max(1, diffDays(startD, endD));
      const daysIn = diffDays(startD, today);
      const pctThrough = Math.max(0, Math.min(100, (daysIn / daysOf) * 100));
      return { phase: p, index: i, pctThrough, daysIn, daysOf, state: 'in-phase' };
    }
  }

  return {
    phase: phases[phases.length - 1],
    index: phases.length - 1,
    pctThrough: 100,
    daysIn: 0,
    daysOf: 0,
    state: 'post-race',
  };
}

/** Whole days from today to raceDate. Negative if race has passed. */
export function daysUntilRace(raceDate: string, today: Date = new Date()): number {
  return diffDays(today, dateOnly(raceDate));
}

/** Weeks (rounded) from today to raceDate. */
export function weeksUntilRace(raceDate: string, today: Date = new Date()): number {
  return Math.round(daysUntilRace(raceDate, today) / 7);
}

/** Total plan duration in weeks (rounded). */
export function planWeeks(planStart: string, raceDate: string): number {
  return Math.round(diffDays(dateOnly(planStart), dateOnly(raceDate)) / 7);
}

/** Phase fraction of total plan duration, used for the phase-strip widths. */
export function phaseFractions(phases: Phase[]): number[] {
  const total =
    diffDays(dateOnly(phases[0].start), dateOnly(phases[phases.length - 1].end)) || 1;
  return phases.map((p) => diffDays(dateOnly(p.start), dateOnly(p.end)) / total);
}

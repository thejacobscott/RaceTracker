import type { RaceNutritionLog, Session } from './db';

export const LONG_RIDE_MILES = 40;

/** A ride or brick whose bike leg is long enough to merit a nutrition log. */
export function isLongRide(s: Session): boolean {
  if (s.type === 'bike' && s.distance >= LONG_RIDE_MILES) return true;
  if (
    s.type === 'brick' &&
    s.brickDetails &&
    s.brickDetails.bikeDistance >= LONG_RIDE_MILES
  ) {
    return true;
  }
  return false;
}

/** Bike-leg miles for either a pure bike or the bike portion of a brick. */
export function rideMiles(s: Session): number {
  if (s.type === 'brick' && s.brickDetails) return s.brickDetails.bikeDistance;
  return s.distance;
}

/** Bike-leg duration in seconds, same logic. */
export function rideSeconds(s: Session): number {
  if (s.type === 'brick' && s.brickDetails) return s.brickDetails.bikeDuration;
  return s.duration;
}

export function rideHours(s: Session): number {
  return rideSeconds(s) / 3600;
}

export function getNutritionForSession(
  logs: RaceNutritionLog[],
  sessionId: string,
): RaceNutritionLog | undefined {
  return logs.find((l) => l.rideSessionId === sessionId);
}

/** Long rides without an attached nutrition log, newest first. */
export function ridesNeedingNutrition(
  sessions: Session[],
  logs: RaceNutritionLog[],
): Session[] {
  const logged = new Set(logs.map((l) => l.rideSessionId));
  return sessions
    .filter(isLongRide)
    .filter((s) => !logged.has(s.id))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Gut-feel 1–5 → color. Resolved from the --gut-N CSS variables in
 *  tokens.css so the palette has one source of truth. */
export const GUT_FEEL_COLORS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'var(--gut-1)',
  2: 'var(--gut-2)',
  3: 'var(--gut-3)',
  4: 'var(--gut-4)',
  5: 'var(--gut-5)',
};

export const GUT_FEEL_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'sick',
  2: 'rough',
  3: 'ok',
  4: 'good',
  5: 'dialed',
};

/** Race-target carb-per-hour band (low/high) — the Peak-phase goal. */
export const CARB_GOAL_G = { low: 60, high: 90 };

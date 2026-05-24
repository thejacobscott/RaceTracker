import type { Session, Settings } from './db';
import { IM703, fmtDuration, parseTargetMinutes } from './fmt';

const MS_PER_DAY = 86_400_000;

const T1_SECONDS = 4 * 60;   // generous transition estimate
const T2_SECONDS = 3 * 60;
const CONFIDENCE = 0.05;     // ±5% range

export type ProjectionBasis = 'recent_data' | 'partial_data' | 'targets_only';

export interface LegProjection {
  seconds: number;
  paceLabel: string;
  fromData: boolean;
}

export interface RaceProjection {
  swim: LegProjection;
  bike: LegProjection;
  run: LegProjection;
  transitionSeconds: number;
  total: number;
  rangeMin: number;
  rangeMax: number;
  basis: ProjectionBasis;
}

function isoNDaysAgo(today: Date, n: number): string {
  return new Date(today.getTime() - n * MS_PER_DAY).toISOString().slice(0, 10);
}

/** Best (lowest) seconds-per-100m swim pace from last 28 days. */
function bestSwimPace(sessions: Session[], today: Date): number | undefined {
  const cutoff = isoNDaysAgo(today, 28);
  let best: number | undefined;
  for (const s of sessions) {
    if (s.type !== 'swim') continue;
    if (s.date < cutoff) continue;
    if (s.distance < 200 || s.duration <= 0) continue;
    const pace = (s.duration / s.distance) * 100;
    if (best === undefined || pace < best) best = pace;
  }
  return best;
}

/** Best (highest) bike MPH from last 28 days. */
function bestBikeMph(sessions: Session[], today: Date): number | undefined {
  const cutoff = isoNDaysAgo(today, 28);
  let best: number | undefined;
  for (const s of sessions) {
    if (s.type !== 'bike') continue;
    if (s.date < cutoff) continue;
    if (s.distance < 5 || s.duration <= 0) continue;
    const mph = s.distance / (s.duration / 3600);
    if (best === undefined || mph > best) best = mph;
  }
  return best;
}

/** Best (lowest) seconds-per-mile run pace from last 28 days. */
function bestRunPace(sessions: Session[], today: Date): number | undefined {
  const cutoff = isoNDaysAgo(today, 28);
  let best: number | undefined;
  for (const s of sessions) {
    if (s.type !== 'run') continue;
    if (s.date < cutoff) continue;
    if (s.distance < 1 || s.duration <= 0) continue;
    const pace = s.duration / s.distance;
    if (best === undefined || pace < best) best = pace;
  }
  return best;
}

/**
 * Project race finish from recent best paces. Falls back to settings targets for
 * disciplines with no recent data. Reports `basis` so the UI can communicate
 * confidence honestly.
 */
export function projectRaceTime(
  sessions: Session[],
  settings: Settings,
  today: Date = new Date(),
): RaceProjection {
  const swimPace = bestSwimPace(sessions, today);
  const bikeMph = bestBikeMph(sessions, today);
  const runPace = bestRunPace(sessions, today);

  const swimTargetMin = parseTargetMinutes(settings.swimTarget);
  const bikeTargetMin = parseTargetMinutes(settings.bikeTarget);
  const runTargetMin = parseTargetMinutes(settings.runTarget);

  const swim: LegProjection = swimPace !== undefined
    ? {
        seconds: (swimPace / 100) * IM703.swimMeters,
        paceLabel: `${fmtDuration(swimPace)}/100m`,
        fromData: true,
      }
    : {
        seconds: swimTargetMin * 60,
        paceLabel: `${settings.swimTarget} (target)`,
        fromData: false,
      };

  const bike: LegProjection = bikeMph !== undefined
    ? {
        seconds: (IM703.bikeMiles / bikeMph) * 3600,
        paceLabel: `${bikeMph.toFixed(1)} mph`,
        fromData: true,
      }
    : {
        seconds: bikeTargetMin * 60,
        paceLabel: `${settings.bikeTarget} (target)`,
        fromData: false,
      };

  const run: LegProjection = runPace !== undefined
    ? {
        seconds: runPace * IM703.runMiles,
        paceLabel: `${fmtDuration(runPace)}/mi`,
        fromData: true,
      }
    : {
        seconds: runTargetMin * 60,
        paceLabel: `${settings.runTarget} (target)`,
        fromData: false,
      };

  const transitionSeconds = T1_SECONDS + T2_SECONDS;
  const total = swim.seconds + bike.seconds + run.seconds + transitionSeconds;
  const rangeMin = total * (1 - CONFIDENCE);
  const rangeMax = total * (1 + CONFIDENCE);

  const dataLegs = [swim.fromData, bike.fromData, run.fromData].filter(Boolean).length;
  const basis: ProjectionBasis = dataLegs === 3 ? 'recent_data' : dataLegs === 0 ? 'targets_only' : 'partial_data';

  return { swim, bike, run, transitionSeconds, total, rangeMin, rangeMax, basis };
}

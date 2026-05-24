import type { Session } from './db';

export type AcwrZone = 'detraining' | 'sweet' | 'caution' | 'danger';

export interface DailyAcwr {
  date: string; // YYYY-MM-DD
  acute: number;
  chronic: number;
  ratio: number;
  zone: AcwrZone;
}

export interface AcwrSummary {
  acute: number;
  chronic: number;
  ratio: number;
  zone: AcwrZone;
}

const MS_PER_DAY = 86_400_000;

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** sRPE daily load: duration (minutes) × session RPE. Default RPE 5 when not recorded. */
export function dailyLoad(sessions: Session[], date: string): number {
  return sessions
    .filter((s) => s.date === date)
    .reduce((sum, s) => sum + (s.duration / 60) * (s.perceivedEffort ?? 5), 0);
}

export function zoneFor(ratio: number): AcwrZone {
  if (!Number.isFinite(ratio) || ratio === 0) return 'detraining';
  if (ratio < 0.6) return 'detraining';
  if (ratio <= 1.3) return 'sweet';
  if (ratio <= 1.5) return 'caution';
  return 'danger';
}

/** Compute today's ACWR from the sessions. */
export function computeAcwr(sessions: Session[], today: Date = new Date()): AcwrSummary {
  let acute = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(today.getTime() - i * MS_PER_DAY);
    acute += dailyLoad(sessions, toISODate(d));
  }
  let chronicTotal = 0;
  for (let i = 0; i < 28; i++) {
    const d = new Date(today.getTime() - i * MS_PER_DAY);
    chronicTotal += dailyLoad(sessions, toISODate(d));
  }
  const chronic = chronicTotal / 4;
  const ratio = chronic > 0 ? acute / chronic : 0;
  return { acute, chronic, ratio, zone: zoneFor(ratio) };
}

/** Time series of ACWR over the trailing `days` (default 90). Each point is the ratio
 * computed against the trailing 7- and 28-day windows ending on that date. */
export function computeAcwrSeries(
  sessions: Session[],
  days = 90,
  today: Date = new Date(),
): DailyAcwr[] {
  // Pre-index sessions by date for cheap lookups.
  const byDate = new Map<string, number>();
  for (const s of sessions) {
    const load = (s.duration / 60) * (s.perceivedEffort ?? 5);
    byDate.set(s.date, (byDate.get(s.date) ?? 0) + load);
  }

  const todayMid = new Date(today);
  todayMid.setHours(0, 0, 0, 0);
  const series: DailyAcwr[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(todayMid.getTime() - i * MS_PER_DAY);
    let acute = 0;
    let chronicSum = 0;
    for (let k = 0; k < 28; k++) {
      const d = toISODate(new Date(date.getTime() - k * MS_PER_DAY));
      const load = byDate.get(d) ?? 0;
      if (k < 7) acute += load;
      chronicSum += load;
    }
    const chronic = chronicSum / 4;
    const ratio = chronic > 0 ? acute / chronic : 0;
    series.push({
      date: toISODate(date),
      acute,
      chronic,
      ratio,
      zone: zoneFor(ratio),
    });
  }

  return series;
}

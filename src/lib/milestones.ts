import type { GearItem, Session, Settings } from './db';
import type { PhaseName } from './phase';
import { IM703 } from './fmt';

export interface MilestoneContext {
  sessions: Session[];
  gear: GearItem[];
  settings: Settings | null;
  phaseName?: PhaseName;
}

export interface MilestoneDef {
  id: string;
  label: string;
  detail: string;
  /** Pure auto-detection — returns true when the criterion is met by current data. */
  check: (ctx: MilestoneContext) => { complete: boolean; date?: string };
}

function firstMatch(sessions: Session[], predicate: (s: Session) => boolean) {
  const sorted = [...sessions].sort((a, b) => (a.date < b.date ? -1 : 1));
  return sorted.find(predicate);
}

/* Ordered foundation → race day. */
export const MILESTONES: MilestoneDef[] = [
  {
    id: 'pool_test_500',
    label: 'Pool test',
    detail: '500 m without stopping',
    check: ({ sessions }) => {
      const s = firstMatch(sessions, (s) => s.type === 'swim' && s.distance >= 500);
      return { complete: !!s, date: s?.date };
    },
  },
  {
    id: 'road_bike',
    label: 'Road bike acquired',
    detail: 'a bike in the locker, ready for the road',
    check: ({ gear, sessions }) => {
      const bikeGear = gear.find((g) => g.type === 'bike');
      if (bikeGear) return { complete: true, date: bikeGear.purchaseDate };
      // Fallback: first outdoor bike session is a proxy
      const s = firstMatch(sessions, (s) => s.type === 'bike');
      return { complete: !!s, date: s?.date };
    },
  },
  {
    id: 'swim_1500',
    label: 'Swim 1,500 m continuous',
    detail: 'pool lung built',
    check: ({ sessions }) => {
      const s = firstMatch(sessions, (s) => s.type === 'swim' && s.distance >= 1500);
      return { complete: !!s, date: s?.date };
    },
  },
  {
    id: 'first_brick',
    label: 'First brick workout',
    detail: 'bike then run — race rehearsal in miniature',
    check: ({ sessions }) => {
      const s = firstMatch(sessions, (s) => s.type === 'brick');
      return { complete: !!s, date: s?.date };
    },
  },
  {
    id: 'ride_40',
    label: '40-mile outdoor ride',
    detail: 'time in the saddle',
    check: ({ sessions }) => {
      const s = firstMatch(sessions, (s) => s.type === 'bike' && s.distance >= 40);
      return { complete: !!s, date: s?.date };
    },
  },
  {
    id: 'open_water_attempt',
    label: 'Open water swim attempted',
    detail: 'first time in the wetsuit',
    check: ({ sessions }) => {
      const s = firstMatch(sessions, (s) => s.type === 'swim' && s.isOpenWater === true);
      return { complete: !!s, date: s?.date };
    },
  },
  {
    id: 'swim_2000',
    label: 'Swim 2,000 m',
    detail: 'iron lungs — race distance feels reachable',
    check: ({ sessions }) => {
      const s = firstMatch(sessions, (s) => s.type === 'swim' && s.distance >= 2000);
      return { complete: !!s, date: s?.date };
    },
  },
  {
    id: 'brick_50',
    label: '50-mile ride + run brick',
    detail: 'longest race rehearsal',
    check: ({ sessions }) => {
      const s = firstMatch(sessions, (s) => {
        if (s.type !== 'brick') return false;
        if (s.brickDetails) {
          return s.brickDetails.bikeDistance + s.brickDetails.runDistance >= 50;
        }
        return s.distance >= 50;
      });
      return { complete: !!s, date: s?.date };
    },
  },
  {
    id: 'race_distances',
    label: 'All three race distances hit',
    detail: 'swim 1900 m · bike 56 mi · run 13.1 mi (separately)',
    check: ({ sessions }) => {
      const swim = firstMatch(sessions, (s) => s.type === 'swim' && s.distance >= IM703.swimMeters);
      const bike = firstMatch(
        sessions,
        (s) => (s.type === 'bike' && s.distance >= IM703.bikeMiles) ||
               (s.type === 'brick' && (s.brickDetails?.bikeDistance ?? 0) >= IM703.bikeMiles),
      );
      const run = firstMatch(sessions, (s) => s.type === 'run' && s.distance >= IM703.runMiles);
      const dates = [swim?.date, bike?.date, run?.date].filter(Boolean) as string[];
      if (!swim || !bike || !run) return { complete: false };
      return { complete: true, date: dates.sort().pop() };
    },
  },
  {
    id: 'taper_begins',
    label: 'Taper begins',
    detail: 'final 21 days — trust the work',
    check: ({ phaseName }) => ({ complete: phaseName === 'Taper' }),
  },
];

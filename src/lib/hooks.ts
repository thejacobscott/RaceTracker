import { useLiveQuery } from 'dexie-react-hooks';
import {
  db,
  SETTINGS_KEY,
  type BadgeState,
  type GearItem,
  type MilestoneState,
  type PR,
  type RaceNutritionLog,
  type Session,
  type Settings,
} from './db';

/**
 * Reactive list of every logged session, most-recent first.
 * Returns [] while the query is still resolving on first mount.
 */
export function useSessions(): Session[] {
  return useLiveQuery(() => db.sessions.orderBy('date').reverse().toArray(), [], []);
}

/** Sessions within the last N days. */
export function useRecentSessions(days: number): Session[] {
  return useLiveQuery(
    async () => {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      const iso = cutoff.toISOString().slice(0, 10);
      return db.sessions.where('date').aboveOrEqual(iso).reverse().sortBy('date');
    },
    [days],
    [],
  );
}

/** Every piece of gear ever entered, retired or not. */
export function useGear(): GearItem[] {
  return useLiveQuery(() => db.gear.toArray(), [], []);
}

/** Only currently-active gear. */
export function useActiveGear(): GearItem[] {
  return useLiveQuery(() => db.gear.filter((g) => !g.retired).toArray(), [], []);
}

/**
 * The singleton settings record. Returns undefined while loading,
 * or null if the user has not configured settings yet. Consumers should
 * gate UI on the loaded? / configured? distinction.
 */
export function useSettings(): Settings | undefined | null {
  return useLiveQuery(async () => {
    const s = await db.settings.get(SETTINGS_KEY);
    return s ?? null;
  });
}

export function useMilestones(): MilestoneState[] {
  return useLiveQuery(() => db.milestones.toArray(), [], []);
}

export function useBadges(): BadgeState[] {
  return useLiveQuery(() => db.badges.toArray(), [], []);
}

export function usePRs(): PR[] {
  return useLiveQuery(() => db.prs.toArray(), [], []);
}

export function useNutrition(): RaceNutritionLog[] {
  return useLiveQuery(() => db.nutrition.toArray(), [], []);
}

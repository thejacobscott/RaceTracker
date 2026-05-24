import Dexie, { type Table } from 'dexie';

export type Discipline = 'swim' | 'bike' | 'run' | 'brick' | 'strength';

export type GearType =
  | 'bike'
  | 'shoes'
  | 'wetsuit'
  | 'helmet'
  | 'goggles'
  | 'apparel'
  | 'nutrition'
  | 'other';

export interface BrickDetails {
  bikeDistance: number;   // miles
  bikeDuration: number;   // seconds
  runDistance: number;    // miles
  runDuration: number;    // seconds
}

export interface Session {
  id: string;                  // uuid
  date: string;                // YYYY-MM-DD
  type: Discipline;
  distance: number;            // meters for swim, miles for bike/run
  duration: number;            // seconds
  avgHr?: number;
  maxHr?: number;
  calories?: number;
  elevation?: number;          // feet
  perceivedEffort?: number;    // 1–10
  isOpenWater?: boolean;
  notes?: string;
  brickDetails?: BrickDetails;
  gearUsed?: string[];         // gear item IDs
  createdAt: number;
}

export interface GearItem {
  id: string;
  name: string;
  type: GearType;
  brand?: string;
  cost?: number;
  purchaseDate?: string;       // YYYY-MM-DD
  retired?: boolean;
  notes?: string;

  trackMiles?: boolean;
  startingMiles?: number;
  replaceAtMiles?: number;

  uses?: number;               // for wetsuits etc.

  serviceIntervalMiles?: number;
  lastServicedAt?: string;
}

export interface Settings {
  raceName: string;
  raceDate: string;            // YYYY-MM-DD
  selectedRaceId?: string;     // links to the static race catalog when picked from Race Finder
  planStartDate: string;       // YYYY-MM-DD
  planLength: 7 | 10;
  targetFinish: string;        // "6:30"
  swimTarget: string;          // "0:55"
  bikeTarget: string;          // "3:15"
  runTarget: string;           // "2:30"
  weight?: number;
  restingHr?: number;
  athleteName?: string;
  /** Free-text course notes for race-day pacing — terrain, weather, hazards. */
  courseNotes?: string;
  /** T1 target seconds — overrides the 4-min default in the pacing planner. */
  t1Seconds?: number;
  /** T2 target seconds — overrides the 3-min default. */
  t2Seconds?: number;
}

export interface MilestoneState {
  id: string;
  completed: boolean;
  completedDate?: string;
  manual?: boolean;
}

export interface BadgeState {
  id: string;
  earnedDate: string;
  sessionId?: string;
}

export interface PR {
  id: string;
  category: string;            // 'longest_swim_m', 'longest_bike_mi', etc.
  value: number;
  sessionId?: string;
  date: string;
}

export interface RaceNutritionLog {
  id: string;
  rideSessionId: string;
  carbsPerHour: number;
  caloriesPerHour: number;
  fluidPerHour: number;
  electrolytes?: string;
  itemsConsumed: string;
  gutFeel: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export const SETTINGS_KEY = 'singleton' as const;

export class TriDB extends Dexie {
  sessions!: Table<Session, string>;
  gear!: Table<GearItem, string>;
  settings!: Table<Settings, string>;
  milestones!: Table<MilestoneState, string>;
  badges!: Table<BadgeState, string>;
  prs!: Table<PR, string>;
  nutrition!: Table<RaceNutritionLog, string>;

  constructor() {
    super('TriTracker');
    this.version(1).stores({
      sessions: 'id, date, type, createdAt',
      gear: 'id, type',
      settings: '',
      milestones: 'id, completed',
      badges: 'id, earnedDate',
      prs: 'id, category, date',
      nutrition: 'id, rideSessionId',
    });
  }
}

export const db = new TriDB();

/** uuid v4 — uses Crypto API, available in every browser we target. */
export function uuid(): string {
  return crypto.randomUUID();
}

/** Wrap a partial session and write it. Returns the persisted record. */
export async function addSession(
  input: Omit<Session, 'id' | 'createdAt'> & Partial<Pick<Session, 'id' | 'createdAt'>>,
): Promise<Session> {
  const record: Session = {
    id: input.id ?? uuid(),
    createdAt: input.createdAt ?? Date.now(),
    ...input,
  };
  await db.sessions.put(record);
  return record;
}

/** Read the singleton settings record. */
export function getSettings(): Promise<Settings | undefined> {
  return db.settings.get(SETTINGS_KEY);
}

/** Replace the singleton settings record. */
export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  const existing = (await getSettings()) ?? {};
  await db.settings.put({ ...(existing as Settings), ...patch } as Settings, SETTINGS_KEY);
}

/* ---------- JSON export / import ---------- */

export const EXPORT_VERSION = 1;

export interface ExportData {
  version: 1;
  exportedAt: string;
  sessions: Session[];
  gear: GearItem[];
  settings: Settings | null;
  milestones: MilestoneState[];
  badges: BadgeState[];
  prs: PR[];
  nutrition: RaceNutritionLog[];
}

export async function exportAllData(): Promise<ExportData> {
  const [sessions, gear, settings, milestones, badges, prs, nutrition] = await Promise.all([
    db.sessions.toArray(),
    db.gear.toArray(),
    db.settings.get(SETTINGS_KEY),
    db.milestones.toArray(),
    db.badges.toArray(),
    db.prs.toArray(),
    db.nutrition.toArray(),
  ]);
  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    sessions,
    gear,
    settings: settings ?? null,
    milestones,
    badges,
    prs,
    nutrition,
  };
}

/** Build a JSON blob from the export shape, trigger a browser download, return the file name. */
export async function downloadJsonExport(): Promise<string> {
  const data = await exportAllData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const today = new Date().toISOString().slice(0, 10);
  const filename = `tri-tracker-export-${today}.json`;
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return filename;
}

export interface ImportResult {
  ok: boolean;
  error?: string;
  counts?: Record<string, number>;
}

export async function importAllData(raw: unknown): Promise<ImportResult> {
  if (typeof raw !== 'object' || raw === null) {
    return { ok: false, error: 'Import data must be a JSON object.' };
  }
  const data = raw as Partial<ExportData>;
  if (data.version !== EXPORT_VERSION) {
    return {
      ok: false,
      error: `Unsupported export version: expected ${EXPORT_VERSION}, got ${String(data.version)}.`,
    };
  }
  const arrayFields = ['sessions', 'gear', 'milestones', 'badges', 'prs', 'nutrition'] as const;
  for (const field of arrayFields) {
    if (data[field] !== undefined && !Array.isArray(data[field])) {
      return { ok: false, error: `Field "${field}" must be an array.` };
    }
  }
  if (data.settings !== undefined && data.settings !== null && typeof data.settings !== 'object') {
    return { ok: false, error: 'Field "settings" must be an object or null.' };
  }

  const tables = [
    db.sessions,
    db.gear,
    db.settings,
    db.milestones,
    db.badges,
    db.prs,
    db.nutrition,
  ];

  await db.transaction('rw', tables, async () => {
    await Promise.all(tables.map((t) => t.clear()));
    const writes: Array<Promise<unknown>> = [];
    if (data.sessions?.length) writes.push(db.sessions.bulkPut(data.sessions));
    if (data.gear?.length) writes.push(db.gear.bulkPut(data.gear));
    if (data.settings) writes.push(db.settings.put(data.settings as Settings, SETTINGS_KEY));
    if (data.milestones?.length) writes.push(db.milestones.bulkPut(data.milestones));
    if (data.badges?.length) writes.push(db.badges.bulkPut(data.badges));
    if (data.prs?.length) writes.push(db.prs.bulkPut(data.prs));
    if (data.nutrition?.length) writes.push(db.nutrition.bulkPut(data.nutrition));
    await Promise.all(writes);
  });

  return {
    ok: true,
    counts: {
      sessions: data.sessions?.length ?? 0,
      gear: data.gear?.length ?? 0,
      settings: data.settings ? 1 : 0,
      milestones: data.milestones?.length ?? 0,
      badges: data.badges?.length ?? 0,
      prs: data.prs?.length ?? 0,
      nutrition: data.nutrition?.length ?? 0,
    },
  };
}

/**
 * Drop a realistic 10-week training history into the DB so the Dashboard has
 * something to render before any real workouts are logged. Clears existing
 * sessions + settings first. Dev-only: also exposed on window.seedDevData().
 */
export async function seedDevData(): Promise<{ sessions: number }> {
  await db.transaction('rw', db.sessions, db.settings, async () => {
    await db.sessions.clear();
    await db.settings.clear();
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const race = new Date(today);
  race.setMonth(race.getMonth() + 10);
  const planStart = new Date(today);
  planStart.setMonth(planStart.getMonth() - 2);

  const isoDate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  await db.settings.put(
    {
      raceName: 'Ironman 70.3 Mont Tremblant',
      raceDate: isoDate(race),
      planStartDate: isoDate(planStart),
      planLength: 10,
      targetFinish: '6:30',
      swimTarget: '0:55',
      bikeTarget: '3:15',
      runTarget: '2:30',
      athleteName: 'Jacob',
      weight: 190,
      restingHr: 56,
    },
    SETTINGS_KEY,
  );

  // Anchor on the current week's Monday
  const dow = today.getDay();
  const offset = dow === 0 ? -6 : 1 - dow;
  const currentMonday = new Date(today);
  currentMonday.setDate(today.getDate() + offset);

  const WEEKS_BACK = 10;
  const sessions: Session[] = [];
  let createdAt = Date.now() - WEEKS_BACK * 7 * 86_400_000;

  const push = (s: Omit<Session, 'id' | 'createdAt'>) => {
    if (s.date > isoDate(today)) return; // never seed the future
    sessions.push({ ...s, id: crypto.randomUUID(), createdAt: createdAt++ });
  };

  for (let w = 0; w < WEEKS_BACK; w++) {
    // 0 = oldest week, WEEKS_BACK-1 = current week
    const weekMon = new Date(currentMonday);
    weekMon.setDate(currentMonday.getDate() - (WEEKS_BACK - 1 - w) * 7);
    const day = (offsetDays: number) => {
      const d = new Date(weekMon);
      d.setDate(weekMon.getDate() + offsetDays);
      return isoDate(d);
    };

    // Progressive build: lighter weeks early, fuller weeks later
    const p = w / (WEEKS_BACK - 1); // 0 → 1
    const lerp = (a: number, b: number) => a + (b - a) * p;

    // Swim — Mon (always), Wed (after week 1)
    push({
      date: day(0),
      type: 'swim',
      distance: Math.round(lerp(700, 1500)),
      duration: Math.round(lerp(25 * 60, 45 * 60)),
      avgHr: Math.round(lerp(135, 145)),
      perceivedEffort: 5,
      notes: 'pool · drills + steady',
    });
    if (w >= 1) {
      push({
        date: day(2),
        type: 'swim',
        distance: Math.round(lerp(800, 1800)),
        duration: Math.round(lerp(28 * 60, 50 * 60)),
        avgHr: Math.round(lerp(140, 150)),
        perceivedEffort: 6,
        notes: 'pool · intervals',
      });
    }

    // Bike — Tue short, Sat long
    push({
      date: day(1),
      type: 'bike',
      distance: +lerp(8, 16).toFixed(1),
      duration: Math.round(lerp(32 * 60, 58 * 60)),
      avgHr: Math.round(lerp(130, 142)),
      elevation: Math.round(lerp(200, 600)),
      perceivedEffort: 5,
      notes: 'spin · zone 2',
    });
    push({
      date: day(5),
      type: 'bike',
      distance: +lerp(18, 32).toFixed(1),
      duration: Math.round(lerp(70 * 60, 130 * 60)),
      avgHr: Math.round(lerp(140, 148)),
      elevation: Math.round(lerp(600, 1800)),
      perceivedEffort: 6,
      notes: 'long ride · West Side Highway → Piermont',
    });

    // Run — Tue evening short, Thu tempo, Sun long
    push({
      date: day(1),
      type: 'run',
      distance: +lerp(3.0, 4.5).toFixed(1),
      duration: Math.round(lerp(28 * 60, 42 * 60)),
      avgHr: Math.round(lerp(150, 158)),
      perceivedEffort: 5,
      notes: 'easy · Central Park loop',
    });
    push({
      date: day(3),
      type: 'run',
      distance: +lerp(4.0, 6.5).toFixed(1),
      duration: Math.round(lerp(35 * 60, 56 * 60)),
      avgHr: Math.round(lerp(155, 164)),
      perceivedEffort: 7,
      notes: 'tempo · 3 × 1mi @ 5K',
    });
    push({
      date: day(6),
      type: 'run',
      distance: +lerp(5.0, 9.0).toFixed(1),
      duration: Math.round(lerp(48 * 60, 85 * 60)),
      avgHr: Math.round(lerp(148, 156)),
      elevation: Math.round(lerp(80, 250)),
      perceivedEffort: 6,
      notes: 'long · West Side Highway out-and-back',
    });

    // Brick — last 3 weeks, swap Saturday for a bike + run brick
    if (w >= WEEKS_BACK - 3) {
      const brickBikeMi = +lerp(18, 32).toFixed(1);
      const brickRunMi = +lerp(2.5, 4.0).toFixed(1);
      const brickBikeSec = Math.round(lerp(70 * 60, 130 * 60));
      const brickRunSec = Math.round(lerp(22 * 60, 32 * 60));
      // Replace the long ride entry we just added — pop and re-push as brick
      sessions.pop();
      push({
        date: day(5),
        type: 'brick',
        distance: brickBikeMi + brickRunMi,
        duration: brickBikeSec + brickRunSec,
        avgHr: 148,
        perceivedEffort: 7,
        brickDetails: {
          bikeDistance: brickBikeMi,
          bikeDuration: brickBikeSec,
          runDistance: brickRunMi,
          runDuration: brickRunSec,
        },
        notes: 'brick · ride then run off the bike',
      });
    }
  }

  await db.sessions.bulkPut(sessions);
  return { sessions: sessions.length };
}

/** Wipe every table — useful between seedDevData runs. */
export async function clearAllData(): Promise<void> {
  const tables = [
    db.sessions,
    db.settings,
    db.gear,
    db.milestones,
    db.badges,
    db.prs,
    db.nutrition,
  ];
  await db.transaction('rw', tables, async () => {
    await Promise.all(tables.map((t) => t.clear()));
  });
}

/** For debugging in dev tools — exposes db + seed/clear helpers on window. */
if (typeof window !== 'undefined' && import.meta.env.DEV) {
  Object.assign(window, { db, seedDevData, clearAllData });
}

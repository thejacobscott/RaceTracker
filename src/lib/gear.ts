import type { GearItem, Session, Discipline } from './db';

const MS_PER_DAY = 86_400_000;
const DEFAULT_SHOE_LIFE_MI = 350;
const DEFAULT_BIKE_SERVICE_MI = 500;
const WETSUIT_CARE_THRESHOLD = 10;

export type GearStatus = 'retired' | 'fine' | 'warn' | 'replace';

export interface GearComputed {
  item: GearItem;
  usage: number;          // miles for shoes/bike; open-water uses for wetsuit
  unit: 'mi' | 'uses' | '';
  limit?: number;
  usagePct?: number;      // 0–100+
  daysOwned: number;
  status: GearStatus;
  statusLabel: string;    // human-readable
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function computeGear(
  item: GearItem,
  sessions: Session[],
  today: Date = new Date(),
): GearComputed {
  const purchaseDate = item.purchaseDate ?? isoDate(today);
  const daysOwned = Math.max(
    0,
    Math.round(
      (today.getTime() - new Date(purchaseDate + 'T00:00:00').getTime()) / MS_PER_DAY,
    ),
  );

  let usage = 0;
  let unit: GearComputed['unit'] = '';
  let limit: number | undefined;

  if (item.type === 'shoes') {
    for (const s of sessions) {
      if (s.type !== 'run') continue;
      if (s.date < purchaseDate) continue;
      if (!s.gearUsed?.includes(item.id)) continue;
      usage += s.distance;
    }
    usage += item.startingMiles ?? 0;
    unit = 'mi';
    limit = item.replaceAtMiles ?? DEFAULT_SHOE_LIFE_MI;
  } else if (item.type === 'bike') {
    const since = item.lastServicedAt ?? purchaseDate;
    for (const s of sessions) {
      if (s.date < since) continue;
      if (!s.gearUsed?.includes(item.id)) continue;
      if (s.type === 'bike') usage += s.distance;
      else if (s.type === 'brick' && s.brickDetails) usage += s.brickDetails.bikeDistance;
    }
    usage += item.startingMiles ?? 0;
    unit = 'mi';
    limit = item.serviceIntervalMiles ?? DEFAULT_BIKE_SERVICE_MI;
  } else if (item.type === 'wetsuit') {
    for (const s of sessions) {
      if (s.type !== 'swim') continue;
      if (s.date < purchaseDate) continue;
      if (!s.gearUsed?.includes(item.id)) continue;
      if (s.isOpenWater) usage += 1;
    }
    usage += item.uses ?? 0;
    unit = 'uses';
    limit = WETSUIT_CARE_THRESHOLD;
  }

  const usagePct = limit ? Math.round((usage / limit) * 100) : undefined;

  let status: GearStatus = 'fine';
  let statusLabel = 'active';

  if (item.retired) {
    status = 'retired';
    statusLabel = 'retired';
  } else if (usagePct !== undefined) {
    if (usagePct >= 100) {
      status = 'replace';
      statusLabel = item.type === 'bike' ? 'service overdue' : item.type === 'wetsuit' ? 'care reminder' : 'replace';
    } else if (usagePct >= 80) {
      status = 'warn';
      statusLabel = item.type === 'bike' ? 'service due' : item.type === 'wetsuit' ? 'used often' : 'replace soon';
    }
  }

  return { item, usage, unit, limit, usagePct, daysOwned, status, statusLabel };
}

export function computeAllGear(
  items: GearItem[],
  sessions: Session[],
  today: Date = new Date(),
): GearComputed[] {
  return items.map((item) => computeGear(item, sessions, today));
}

/* ---------- cost dashboard ---------- */

export interface CostSummary {
  total: number;
  byCategory: Array<{ category: string; total: number }>;
  count: number;
  average: number;
  biggest: { name: string; cost: number } | null;
}

export function computeCosts(items: GearItem[]): CostSummary {
  let total = 0;
  let count = 0;
  let biggest: CostSummary['biggest'] = null;
  const byCat = new Map<string, number>();

  for (const item of items) {
    if (item.cost == null) continue;
    total += item.cost;
    count += 1;
    byCat.set(item.type, (byCat.get(item.type) ?? 0) + item.cost);
    if (!biggest || item.cost > biggest.cost) {
      biggest = { name: item.name, cost: item.cost };
    }
  }

  const byCategory = Array.from(byCat.entries())
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  return {
    total,
    byCategory,
    count,
    average: count > 0 ? total / count : 0,
    biggest,
  };
}

/* ---------- gear suggestion for log modal ---------- */

/** Which gear types are relevant when logging a session of this discipline. */
export function relevantGearForDiscipline(discipline: Discipline): GearItem['type'][] {
  switch (discipline) {
    case 'swim':
      return ['wetsuit', 'goggles'];
    case 'bike':
      return ['bike', 'helmet', 'apparel'];
    case 'run':
      return ['shoes', 'apparel'];
    case 'brick':
      return ['bike', 'shoes', 'helmet'];
    case 'strength':
      return ['apparel'];
    default:
      return [];
  }
}

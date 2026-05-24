import type { Discipline } from './db';

export interface ParsedWorkout {
  type?: Discipline;
  duration?: number;     // seconds
  distance?: number;     // miles for run/bike, meters for swim
  avgHr?: number;
  maxHr?: number;
  calories?: number;
  elevation?: number;    // feet
  isOpenWater?: boolean;
  /** A short list of fields the parser was confident about — used in the UI to show "detected: X, Y, Z". */
  detected: string[];
}

const TYPE_KEYWORDS: Array<{ patterns: RegExp[]; type: Discipline }> = [
  { type: 'swim',     patterns: [/\bpool swim\b/i, /\bopen[\s-]?water swim\b/i, /\bswimming\b/i, /\blap swim\b/i] },
  { type: 'bike',     patterns: [/\bout(?:door)? cycle\b/i, /\bindoor cycle\b/i, /\bcycling\b/i, /\bbiking\b/i, /\bride\b/i] },
  { type: 'run',      patterns: [/\bout(?:door)? run\b/i, /\btreadmill\b/i, /\bindoor run\b/i, /\brunning\b/i] },
  { type: 'strength', patterns: [/\bstrength training\b/i, /\bfunctional strength\b/i, /\btraditional strength\b/i] },
];

function detectType(text: string): Discipline | undefined {
  for (const { type, patterns } of TYPE_KEYWORDS) {
    if (patterns.some((p) => p.test(text))) return type;
  }
  return undefined;
}

function parseHMS(s: string): number {
  const parts = s.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function parseDuration(text: string): number | undefined {
  const labeled = /(?:total time|duration|workout time|moving time|elapsed time)[^\d]{0,40}?(\d{1,2}:\d{2}(?::\d{2})?)/i.exec(text);
  if (labeled) {
    const sec = parseHMS(labeled[1]);
    if (sec > 0) return sec;
  }
  const bareHms = /\b(\d{1,2}:\d{2}:\d{2})\b/.exec(text);
  if (bareHms) return parseHMS(bareHms[1]);
  const bareMs = /\b(\d{1,2}:\d{2})\b/.exec(text);
  if (bareMs) return parseHMS(bareMs[1]);
  return undefined;
}

function toNumber(s: string): number {
  return parseFloat(s.replace(/,/g, ''));
}

function parseDistance(text: string, type?: Discipline): number | undefined {
  const tries: RegExp[] = [
    /(?:workout\s+)?distance[^\d]{0,40}?([\d.,]+)\s*(mi|miles?|km|kilometers?|m|meters?|yd|yards?)\b/i,
    /([\d.,]+)\s*(mi|miles?)\b/i,
    /([\d.,]+)\s*(km|kilometers?)\b/i,
    /([\d.,]+)\s*(yd|yards?)\b/i,
    /([\d.,]+)\s*(m|meters?)\b/i,
  ];

  for (const re of tries) {
    const m = re.exec(text);
    if (!m) continue;
    const value = toNumber(m[1]);
    if (!Number.isFinite(value)) continue;
    const unit = m[2].toLowerCase();
    if (unit.startsWith('mi')) return value;
    if (unit.startsWith('km') || unit === 'kilometer' || unit === 'kilometers') {
      return type === 'swim' ? value * 1000 : value * 0.621371;
    }
    if (unit.startsWith('yd') || unit === 'yard' || unit === 'yards') {
      // Yards → meters for swim, otherwise leave as miles equivalent (rare for run/bike)
      return type === 'swim' ? value * 0.9144 : value / 1760;
    }
    if (unit === 'm' || unit.startsWith('meter')) {
      return type === 'swim' ? value : value / 1609.344;
    }
  }
  return undefined;
}

function parseHr(text: string, kind: 'avg' | 'max'): number | undefined {
  const patterns =
    kind === 'avg'
      ? [/(?:avg|average)\s*(?:heart\s*rate|hr)[^\d]{0,40}?(\d+)\s*bpm/i, /avg\s*hr[^\d]{0,40}?(\d+)\b/i]
      : [/(?:max|maximum)\s*(?:heart\s*rate|hr)[^\d]{0,40}?(\d+)\s*bpm/i, /max\s*hr[^\d]{0,40}?(\d+)\b/i];
  for (const p of patterns) {
    const m = p.exec(text);
    if (m) return parseInt(m[1], 10);
  }
  return undefined;
}

function parseCalories(text: string): number | undefined {
  const patterns = [
    /active\s+(?:calories|energy)[^\d]{0,40}?([\d,]+)\s*(?:cal|kcal)?/i,
    /total\s+(?:calories|energy)[^\d]{0,40}?([\d,]+)\s*(?:cal|kcal)?/i,
    /([\d,]+)\s*(?:cal|kcal)\b/i,
  ];
  for (const p of patterns) {
    const m = p.exec(text);
    if (m) return parseInt(m[1].replace(/,/g, ''), 10);
  }
  return undefined;
}

function parseElevation(text: string): number | undefined {
  const re = /(?:elevation\s*gain|total\s*ascent|total\s*elevation)[^\d]{0,40}?([\d,]+)\s*(ft|feet|m|meters?)/i;
  const m = re.exec(text);
  if (!m) return undefined;
  const value = parseInt(m[1].replace(/,/g, ''), 10);
  const unit = m[2].toLowerCase();
  if (unit === 'ft' || unit === 'feet') return value;
  return Math.round(value * 3.28084); // meters → feet
}

/**
 * Best-effort parse of an Apple Workouts share-text dump. Returns a Partial<Session>-ish
 * shape plus a `detected` list naming which fields we found, for UI feedback.
 */
export function parseAppleWatchShare(text: string): ParsedWorkout {
  if (!text || !text.trim()) {
    return { detected: [] };
  }

  const type = detectType(text);
  const duration = parseDuration(text);
  const distance = parseDistance(text, type);
  const avgHr = parseHr(text, 'avg');
  const maxHr = parseHr(text, 'max');
  const calories = parseCalories(text);
  const elevation = parseElevation(text);
  const isOpenWater = /open[\s-]?water/i.test(text);

  const detected: string[] = [];
  if (type) detected.push(type);
  if (duration !== undefined) detected.push('duration');
  if (distance !== undefined) detected.push('distance');
  if (avgHr !== undefined) detected.push('avg HR');
  if (maxHr !== undefined) detected.push('max HR');
  if (calories !== undefined) detected.push('calories');
  if (elevation !== undefined) detected.push('elevation');
  if (isOpenWater && type === 'swim') detected.push('open water');

  return {
    type,
    duration,
    distance,
    avgHr,
    maxHr,
    calories,
    elevation,
    isOpenWater: isOpenWater && type === 'swim' ? true : undefined,
    detected,
  };
}

export type RaceRegion =
  | 'North America'
  | 'Europe'
  | 'Asia'
  | 'Oceania'
  | 'South America'
  | 'Africa';

export type SwimType = 'lake' | 'ocean' | 'river' | 'harbor' | 'bay';

export type Terrain = 'flat' | 'rolling' | 'hilly' | 'mountainous';

export interface RaceEvent {
  id: string;
  name: string;
  location: string;
  region: RaceRegion;
  /** 1–12, typical race month. Used to default the race date on pick. */
  typicalMonth: number;
  swimType: SwimType;
  /** Typical water temperature range in °F. */
  waterTempF: { low: number; high: number };
  bikeElevationFt: number;
  terrain: Terrain;
  /** Short weather window description shown in detail. */
  weather: string;
  /** 1 (chill) → 5 (brutal). Subjective composite of climbs, climate, swim. */
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** The value-add: 1–2 sentences of course-specific tactical advice. */
  strategy: string;
  url?: string;
}

// Curated for v1. Distances, climbs, and dates are approximate — verify on
// the official event page before committing.
export const RACES: RaceEvent[] = [
  // ===== North America =====
  {
    id: 'mont-tremblant',
    name: 'Mont Tremblant',
    location: 'Mont Tremblant, QC',
    region: 'North America',
    typicalMonth: 6,
    swimType: 'lake',
    waterTempF: { low: 64, high: 70 },
    bikeElevationFt: 3400,
    terrain: 'rolling',
    weather: 'mild 65–75 °F, occasional summer storms',
    difficulty: 3,
    strategy:
      'Hilly bike with technical descents — stay aero only when safe and save the legs for the rolling run.',
  },
  {
    id: 'oceanside',
    name: 'Oceanside',
    location: 'Oceanside, CA',
    region: 'North America',
    typicalMonth: 4,
    swimType: 'harbor',
    waterTempF: { low: 58, high: 62 },
    bikeElevationFt: 2700,
    terrain: 'rolling',
    weather: 'cool 55–65 °F, sea fog likely at dawn',
    difficulty: 3,
    strategy:
      'Cold harbor swim — practice your wetsuit start. Big climb at mile 30, then mostly tailwind home.',
  },
  {
    id: 'st-george',
    name: 'St. George',
    location: 'St. George, UT',
    region: 'North America',
    typicalMonth: 5,
    swimType: 'lake',
    waterTempF: { low: 60, high: 68 },
    bikeElevationFt: 4200,
    terrain: 'mountainous',
    weather: 'dry, can hit 90 °F by run',
    difficulty: 5,
    strategy:
      'Snow Canyon climb at mile 40 is the day-maker — soft-pedal everything before it, then save legs for a hot run.',
  },
  {
    id: 'coeur-dalene',
    name: "Coeur d'Alene",
    location: "Coeur d'Alene, ID",
    region: 'North America',
    typicalMonth: 6,
    swimType: 'lake',
    waterTempF: { low: 62, high: 70 },
    bikeElevationFt: 2200,
    terrain: 'rolling',
    weather: 'pine-mountain summer, 60–80 °F',
    difficulty: 3,
    strategy:
      'Clean lake swim, scenic rolling bike — the run gets warm by midday, hydrate aggressively from mile 6.',
  },
  {
    id: 'boulder',
    name: 'Boulder',
    location: 'Boulder, CO',
    region: 'North America',
    typicalMonth: 8,
    swimType: 'lake',
    waterTempF: { low: 70, high: 76 },
    bikeElevationFt: 1900,
    terrain: 'rolling',
    weather: 'high-altitude summer, 65–88 °F',
    difficulty: 4,
    strategy:
      'Altitude is the hidden cost — back HR targets off 5 bpm vs. sea-level efforts. Afternoon thunderstorms have hit this race before.',
  },
  {
    id: 'augusta',
    name: 'Augusta',
    location: 'Augusta, GA',
    region: 'North America',
    typicalMonth: 9,
    swimType: 'river',
    waterTempF: { low: 72, high: 80 },
    bikeElevationFt: 1600,
    terrain: 'rolling',
    weather: 'humid Southern fall, 70–85 °F',
    difficulty: 2,
    strategy:
      'Swim is downstream — fastest 1.2 mi on the calendar. Don\'t blow up the bike chasing splits; humidity bites the run.',
  },
  {
    id: 'atlantic-city',
    name: 'Atlantic City',
    location: 'Atlantic City, NJ',
    region: 'North America',
    typicalMonth: 9,
    swimType: 'bay',
    waterTempF: { low: 68, high: 74 },
    bikeElevationFt: 600,
    terrain: 'flat',
    weather: 'coastal late-summer, 65–80 °F, wind off the ocean',
    difficulty: 2,
    strategy:
      'Pancake-flat bike — wind is the real test. Two-loop boardwalk run is fast if you didn\'t over-bike.',
  },
  {
    id: 'indian-wells-la-quinta',
    name: 'Indian Wells La Quinta',
    location: 'La Quinta, CA',
    region: 'North America',
    typicalMonth: 12,
    swimType: 'lake',
    waterTempF: { low: 62, high: 68 },
    bikeElevationFt: 1300,
    terrain: 'flat',
    weather: 'dry desert winter, 55–75 °F',
    difficulty: 2,
    strategy:
      'Fast, flat desert course. Cool morning swim warms quickly — sunscreen and shade-side pacing on the run.',
  },
  {
    id: 'eagleman',
    name: 'Eagleman',
    location: 'Cambridge, MD',
    region: 'North America',
    typicalMonth: 6,
    swimType: 'river',
    waterTempF: { low: 74, high: 80 },
    bikeElevationFt: 500,
    terrain: 'flat',
    weather: 'Chesapeake summer, hot + humid, 80–95 °F',
    difficulty: 3,
    strategy:
      'Famously flat and famously hot — under-bike to survive the run. Ice in the kit at every aid station.',
  },
  {
    id: 'lake-placid',
    name: 'Lake Placid',
    location: 'Lake Placid, NY',
    region: 'North America',
    typicalMonth: 9,
    swimType: 'lake',
    waterTempF: { low: 64, high: 72 },
    bikeElevationFt: 3800,
    terrain: 'hilly',
    weather: 'Adirondack early fall, 55–72 °F',
    difficulty: 4,
    strategy:
      'Mirror Lake swim is calm and clear. Bike has real climbs on the Wilmington stretch — gear low and spin them.',
  },
  {
    id: 'chattanooga',
    name: 'Chattanooga',
    location: 'Chattanooga, TN',
    region: 'North America',
    typicalMonth: 5,
    swimType: 'river',
    waterTempF: { low: 68, high: 76 },
    bikeElevationFt: 2400,
    terrain: 'rolling',
    weather: 'spring Southeast, 60–80 °F',
    difficulty: 3,
    strategy:
      'Downstream swim is fast. Bike climbs on Suck Creek — protect the legs there for a two-loop run that adds up.',
  },
  {
    id: 'maine',
    name: 'Maine',
    location: 'Old Orchard Beach, ME',
    region: 'North America',
    typicalMonth: 8,
    swimType: 'ocean',
    waterTempF: { low: 60, high: 68 },
    bikeElevationFt: 1700,
    terrain: 'rolling',
    weather: 'New England summer, 65–80 °F',
    difficulty: 3,
    strategy:
      'Cold Atlantic swim — practice ocean entry through small surf. Bike is rolling but rideable; run is flat beach-town.',
  },
  {
    id: 'cozumel',
    name: 'Cozumel',
    location: 'Cozumel, Mexico',
    region: 'North America',
    typicalMonth: 9,
    swimType: 'ocean',
    waterTempF: { low: 80, high: 84 },
    bikeElevationFt: 600,
    terrain: 'flat',
    weather: 'tropical 80–88 °F, high humidity',
    difficulty: 3,
    strategy:
      'Ocean swim with a strong current sweep — sight aggressively. Heat and humidity make the run the real event.',
  },

  // ===== Europe =====
  {
    id: 'mallorca',
    name: 'Mallorca',
    location: 'Alcúdia, Spain',
    region: 'Europe',
    typicalMonth: 5,
    swimType: 'ocean',
    waterTempF: { low: 62, high: 68 },
    bikeElevationFt: 2800,
    terrain: 'rolling',
    weather: 'Mediterranean spring, 60–75 °F',
    difficulty: 3,
    strategy:
      'Bay swim can chop if wind picks up. Bike rolls inland through orange groves — climbs are short but constant.',
  },
  {
    id: 'lanzarote',
    name: 'Lanzarote',
    location: 'Puerto del Carmen, Spain',
    region: 'Europe',
    typicalMonth: 3,
    swimType: 'ocean',
    waterTempF: { low: 64, high: 68 },
    bikeElevationFt: 3200,
    terrain: 'mountainous',
    weather: 'Canary spring, dry + windy, 60–72 °F',
    difficulty: 5,
    strategy:
      'Volcanic island wind is the great equalizer — every hill is harder than it looks. Conservative bike or you\'ll walk the run.',
  },
  {
    id: 'marbella',
    name: 'Marbella',
    location: 'Marbella, Spain',
    region: 'Europe',
    typicalMonth: 4,
    swimType: 'ocean',
    waterTempF: { low: 62, high: 66 },
    bikeElevationFt: 3500,
    terrain: 'hilly',
    weather: 'Andalusian spring, 60–72 °F',
    difficulty: 4,
    strategy:
      'Hilly bike through the Sierra Blanca foothills. Long climb at mile 25 — spin it, don\'t mash it.',
  },
  {
    id: 'nice',
    name: 'Nice',
    location: 'Nice, France',
    region: 'Europe',
    typicalMonth: 9,
    swimType: 'ocean',
    waterTempF: { low: 70, high: 76 },
    bikeElevationFt: 3600,
    terrain: 'hilly',
    weather: 'Côte d\'Azur late summer, 70–82 °F',
    difficulty: 4,
    strategy:
      'Mediterranean swim straight off the Promenade. The bike climbs into the hinterland — pace the long ascent or pay for it on the run.',
  },
  {
    id: 'vichy',
    name: 'Vichy',
    location: 'Vichy, France',
    region: 'Europe',
    typicalMonth: 8,
    swimType: 'lake',
    waterTempF: { low: 68, high: 74 },
    bikeElevationFt: 2100,
    terrain: 'rolling',
    weather: 'central French summer, 65–82 °F',
    difficulty: 3,
    strategy:
      'Allier lake is calm. Rolling country bike — fast if the legs cooperate, scenic regardless.',
  },
  {
    id: 'lahti',
    name: 'Lahti',
    location: 'Lahti, Finland',
    region: 'Europe',
    typicalMonth: 7,
    swimType: 'lake',
    waterTempF: { low: 65, high: 70 },
    bikeElevationFt: 2300,
    terrain: 'rolling',
    weather: 'Nordic summer, 60–75 °F',
    difficulty: 3,
    strategy:
      'Cool, clean lake swim. Bike weaves through pine forest — manageable rollers, beautiful course.',
  },
  {
    id: 'tallinn',
    name: 'Tallinn',
    location: 'Tallinn, Estonia',
    region: 'Europe',
    typicalMonth: 8,
    swimType: 'ocean',
    waterTempF: { low: 64, high: 70 },
    bikeElevationFt: 1100,
    terrain: 'flat',
    weather: 'Baltic late summer, 60–75 °F',
    difficulty: 2,
    strategy:
      'Cool Baltic swim, fast flat bike through forests, urban run through the old town. PR-friendly course.',
  },

  // ===== Oceania =====
  {
    id: 'cairns',
    name: 'Cairns',
    location: 'Cairns, Australia',
    region: 'Oceania',
    typicalMonth: 6,
    swimType: 'ocean',
    waterTempF: { low: 74, high: 80 },
    bikeElevationFt: 1500,
    terrain: 'rolling',
    weather: 'tropical winter, 70–82 °F',
    difficulty: 3,
    strategy:
      'Reef swim is gorgeous and warm. Captain Cook Highway has small climbs and ocean tailwinds — read the wind.',
  },
  {
    id: 'western-sydney',
    name: 'Western Sydney',
    location: 'Sydney, Australia',
    region: 'Oceania',
    typicalMonth: 11,
    swimType: 'lake',
    waterTempF: { low: 68, high: 74 },
    bikeElevationFt: 2200,
    terrain: 'rolling',
    weather: 'spring transition, 65–82 °F',
    difficulty: 3,
    strategy:
      'Penrith Lakes swim is fair. Rolling bike with some short kickers — manage them with cadence, not muscle.',
  },

  // ===== Asia =====
  {
    id: 'subic-bay',
    name: 'Subic Bay',
    location: 'Subic Bay, Philippines',
    region: 'Asia',
    typicalMonth: 3,
    swimType: 'bay',
    waterTempF: { low: 78, high: 84 },
    bikeElevationFt: 2400,
    terrain: 'rolling',
    weather: 'tropical, 75–88 °F, very humid',
    difficulty: 4,
    strategy:
      'Warm bay swim, rolling jungle bike. The real test is the humidity on the run — pre-cool aggressively at every aid station.',
  },

  // ===== Africa =====
  {
    id: 'cape-town',
    name: 'Cape Town',
    location: 'Cape Town, South Africa',
    region: 'Africa',
    typicalMonth: 1,
    swimType: 'ocean',
    waterTempF: { low: 60, high: 66 },
    bikeElevationFt: 2500,
    terrain: 'rolling',
    weather: 'southern summer, 65–82 °F, windy',
    difficulty: 4,
    strategy:
      'Cold ocean swim with kelp. Strong south-easter wind on the bike is the great equalizer — patience.',
  },

  // ===== South America =====
  {
    id: 'pucon',
    name: 'Pucón',
    location: 'Pucón, Chile',
    region: 'South America',
    typicalMonth: 1,
    swimType: 'lake',
    waterTempF: { low: 60, high: 66 },
    bikeElevationFt: 2700,
    terrain: 'hilly',
    weather: 'Andean summer, 60–80 °F, can rain',
    difficulty: 4,
    strategy:
      'Clean lake swim under the volcano. Bike has real climbs into the foothills — gear conservatively from the start.',
  },
];

export const RACES_BY_ID: Record<string, RaceEvent> = Object.fromEntries(
  RACES.map((r) => [r.id, r]),
);

export const REGIONS: RaceRegion[] = [
  'North America',
  'Europe',
  'Oceania',
  'Asia',
  'Africa',
  'South America',
];

export function monthLabel(m: number): string {
  return new Date(2000, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

/** Canonical display title for a race. Currently everything in the catalog
 *  is an Ironman 70.3-branded event, but the prefix lives here so future
 *  non-branded events can opt out without grepping for the string. */
export function formatRaceTitle(r: RaceEvent): string {
  return `Ironman 70.3 ${r.name}`;
}

/** Default raceDate to mid-month of the next occurrence of typicalMonth. */
export function suggestRaceDate(typicalMonth: number, today: Date = new Date()): string {
  const year = today.getMonth() + 1 > typicalMonth ? today.getFullYear() + 1 : today.getFullYear();
  const d = new Date(year, typicalMonth - 1, 15);
  return d.toISOString().slice(0, 10);
}

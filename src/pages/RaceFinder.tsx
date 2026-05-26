import { useMemo, useState } from 'react';
import { useSettings } from '@/lib/hooks';
import {
  RACES,
  REGIONS,
  monthLabel,
  type RaceEvent,
  type RaceRegion,
  type Terrain,
} from '@/lib/races';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { RaceCard } from '@/components/races/RaceCard';
import { RaceDetailModal } from '@/components/races/RaceDetailModal';

type RegionFilter = 'all' | RaceRegion;
type TerrainFilter = 'all' | Terrain;
type MonthFilter = 'all' | number;

const TERRAINS: Terrain[] = ['flat', 'rolling', 'hilly', 'mountainous'];

export default function RaceFinder() {
  const settings = useSettings();
  const [region, setRegion] = useState<RegionFilter>('all');
  const [terrain, setTerrain] = useState<TerrainFilter>('all');
  const [month, setMonth] = useState<MonthFilter>('all');
  const [openRace, setOpenRace] = useState<RaceEvent | null>(null);

  const filtered = useMemo(() => {
    return RACES.filter((r) => {
      if (region !== 'all' && r.region !== region) return false;
      if (terrain !== 'all' && r.terrain !== terrain) return false;
      if (month !== 'all' && r.typicalMonth !== month) return false;
      return true;
    }).sort((a, b) => a.typicalMonth - b.typicalMonth);
  }, [region, terrain, month]);

  const selectedId = settings?.selectedRaceId;

  return (
    <>
      <article className="space-y-12">
        <SectionLabel
          numeral="VI"
          title="Race Finder"
          kicker="conditions, climbs, and a course-specific strategy per event"
        />

        {/* Filters */}
        <section className="space-y-4 border-b border-rule pb-6">
          <FilterRow label="region">
            <Pill active={region === 'all'} onClick={() => setRegion('all')}>
              all
            </Pill>
            {REGIONS.map((r) => (
              <Pill key={r} active={region === r} onClick={() => setRegion(r)}>
                {r}
              </Pill>
            ))}
          </FilterRow>

          <FilterRow label="terrain">
            <Pill active={terrain === 'all'} onClick={() => setTerrain('all')}>
              all
            </Pill>
            {TERRAINS.map((t) => (
              <Pill key={t} active={terrain === t} onClick={() => setTerrain(t)}>
                {t}
              </Pill>
            ))}
          </FilterRow>

          <FilterRow label="month">
            <Pill active={month === 'all'} onClick={() => setMonth('all')}>
              all
            </Pill>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <Pill key={m} active={month === m} onClick={() => setMonth(m)}>
                {monthLabel(m).toLowerCase()}
              </Pill>
            ))}
          </FilterRow>
        </section>

        {/* Result count */}
        <header className="flex items-baseline justify-between">
          <span className="caps">
            <span className="data not-italic text-ink">{filtered.length}</span> race
            {filtered.length === 1 ? '' : 's'}
          </span>
          {selectedId && (
            <span className="kicker text-ink-muted">
              your race: <span className="data not-italic text-accent">{settings?.raceName}</span>
            </span>
          )}
        </header>

        {filtered.length === 0 ? (
          <p className="font-display italic text-ink-muted text-[1.125rem] py-8">
            No races match this filter combination. Try widening it.
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-fr">
            {filtered.map((race) => (
              <li key={race.id} className="contents">
                <RaceCard
                  race={race}
                  selected={race.id === selectedId}
                  onOpen={() => setOpenRace(race)}
                />
              </li>
            ))}
          </ul>
        )}

        <p className="caps text-ink-faint text-center pt-8">
          catalog is curated · verify dates and details on the official event page
        </p>
      </article>

      {openRace && (
        <RaceDetailModal
          race={openRace}
          currentSettings={settings ?? null}
          onClose={() => setOpenRace(null)}
        />
      )}
    </>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-x-4 gap-y-2 flex-wrap">
      <span className="caps text-ink-faint w-16 shrink-0">{label}</span>
      <div className="flex items-baseline gap-x-3 gap-y-1 flex-wrap">{children}</div>
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`caps transition-colors hover:underline focus-visible:underline underline-offset-4 decoration-rule ${
        active ? 'text-ink' : 'text-ink-faint hover:text-ink-muted'
      }`}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}

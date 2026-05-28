import { MapPin } from 'lucide-react';
import type { RaceEvent } from '@/lib/races';
import { monthLabel } from '@/lib/races';

interface Props {
  race: RaceEvent;
  selected?: boolean;
  onOpen: () => void;
}

// Terrain is a difficulty signal, not a discipline — uses status tokens.
// flat / rolling stay neutral; hilly warns; mountainous = danger.
const TERRAIN_TINT: Record<RaceEvent['terrain'], string> = {
  flat: 'text-ink-muted',
  rolling: 'text-ink-muted',
  hilly: 'text-warn',
  mountainous: 'text-danger',
};

export function RaceCard({ race, selected, onOpen }: Props) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`spec-card h-full min-h-[210px] flex flex-col gap-3 text-left transition-colors hover:border-ink-muted ${
        selected ? 'border-accent bg-paper-2' : ''
      }`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="kicker text-ink-muted">{race.region}</span>
          <h3 className="font-display text-h3 leading-tight text-ink">{race.name}</h3>
          <span className="caps text-ink-faint inline-flex items-center gap-1.5">
            <MapPin size={11} aria-hidden="true" />
            {race.location}
          </span>
        </div>
        {selected && <span className="caps text-accent shrink-0">your race</span>}
      </header>

      <div className="flex-1 flex items-baseline gap-6 flex-wrap pt-1">
        <Stat label="month" value={monthLabel(race.typicalMonth)} />
        <Stat label="climb" value={`${race.bikeElevationFt.toLocaleString()} ft`} />
        <Stat label="water" value={`${race.waterTempF.low}–${race.waterTempF.high}°F`} />
      </div>

      <footer className="flex items-center justify-between gap-2 pt-2 border-t border-rule">
        <span className={`caps ${TERRAIN_TINT[race.terrain]}`}>{race.terrain}</span>
        <DifficultyDots level={race.difficulty} />
      </footer>
    </button>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="caps text-ink-faint">{label}</span>
      <span className="data text-body text-ink">{value}</span>
    </div>
  );
}

function DifficultyDots({ level }: { level: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`difficulty ${level} of 5`}>
      <span className="caps text-ink-faint">difficulty</span>
      <span className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`inline-block w-1.5 h-1.5 rounded-full ${
              i <= level ? 'bg-ink' : 'border border-rule bg-paper'
            }`}
            aria-hidden
          />
        ))}
      </span>
    </div>
  );
}

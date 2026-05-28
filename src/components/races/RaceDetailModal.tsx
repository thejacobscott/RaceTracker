import { useEffect, useState } from 'react';
import { Check, ExternalLink, MapPin, X } from 'lucide-react';
import type { Settings } from '@/lib/db';
import { saveSettings } from '@/lib/db';
import type { RaceEvent } from '@/lib/races';
import { formatRaceTitle, monthLabel, suggestRaceDate } from '@/lib/races';
import { useFocusTrap } from '@/lib/useFocusTrap';

interface Props {
  race: RaceEvent;
  currentSettings: Settings | null;
  onClose: () => void;
}

export function RaceDetailModal({ race, currentSettings, onClose }: Props) {
  const [saving, setSaving] = useState(false);
  const selected = currentSettings?.selectedRaceId === race.id;
  const trapRef = useFocusTrap<HTMLDivElement>(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const handleSelect = async () => {
    setSaving(true);
    const patch: Partial<Settings> = {
      raceName: formatRaceTitle(race),
      selectedRaceId: race.id,
    };
    if (!currentSettings?.raceDate) {
      patch.raceDate = suggestRaceDate(race.typicalMonth);
    }
    // Only write course notes if there are none yet — don't blow away user-written ones.
    if (!currentSettings?.courseNotes?.trim()) {
      patch.courseNotes = race.strategy;
    }
    await saveSettings(patch);
    setSaving(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-paper/85 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="race-modal-title"
    >
      <div
        ref={trapRef}
        className="my-8 md:my-12 mx-4 md:mx-auto md:max-w-[640px] bg-paper border border-rule"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-6 px-6 md:px-10 pt-6 md:pt-8 pb-4 border-b border-rule">
          <div className="flex flex-col gap-1">
            <span className="kicker text-ink-muted">{race.region}</span>
            <h2 id="race-modal-title" className="font-display text-h2-sm leading-tight">
              {formatRaceTitle(race)}
            </h2>
            <span className="caps text-ink-faint inline-flex items-center gap-1.5">
              <MapPin size={11} aria-hidden="true" />
              {race.location}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="close"
            className="text-ink-muted hover:text-ink"
          >
            <X size={18} />
          </button>
        </header>

        <div className="px-6 md:px-10 py-6 md:py-8 space-y-8">
          {/* Conditions row */}
          <section>
            <span className="caps text-ink-muted">conditions</span>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-8 pt-3">
              <Stat label="month" value={monthLabel(race.typicalMonth)} />
              <Stat label="swim" value={race.swimType} />
              <Stat label="water" value={`${race.waterTempF.low}–${race.waterTempF.high}°F`} />
              <Stat label="climb" value={`${race.bikeElevationFt.toLocaleString()} ft`} />
              <Stat label="terrain" value={race.terrain} accent />
              <Stat label="difficulty" value={`${race.difficulty} / 5`} />
            </dl>
          </section>

          {/* Weather window */}
          <section className="space-y-2">
            <span className="caps text-ink-muted">weather window</span>
            <p className="text-body text-ink">{race.weather}</p>
          </section>

          {/* Strategy — the value-add */}
          <section className="space-y-2 border-l-2 border-accent pl-4">
            <span className="caps text-accent">course strategy</span>
            <p className="font-display italic text-lede text-ink leading-relaxed">
              {race.strategy}
            </p>
          </section>

          {race.url && (
            <a
              href={race.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 caps text-ink-muted hover:text-ink"
            >
              official event page
              <ExternalLink size={12} />
            </a>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t border-rule">
            {selected ? (
              <>
                <p className="text-caption text-ink-faint italic font-display max-w-xs">
                  the dashboard countdown, pacing plan, and course notes are
                  already tracking this race.
                </p>
                <span className="caps text-accent inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Check size={14} aria-hidden="true" />
                  this is your selected race
                </span>
              </>
            ) : (
              <>
                <p className="text-caption text-ink-faint italic font-display max-w-xs">
                  selecting writes the name, sets the date if blank, and seeds
                  course notes from the strategy above.
                </p>
                <button
                  type="button"
                  onClick={handleSelect}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-ink text-paper caps hover:bg-accent whitespace-nowrap disabled:opacity-50"
                >
                  <Check size={14} aria-hidden="true" />
                  select this race
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="caps text-ink-faint">{label}</span>
      <span className={`data text-body-lg ${accent ? 'text-accent' : 'text-ink'} capitalize`}>
        {value}
      </span>
    </div>
  );
}

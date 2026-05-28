import type { SwimLegPlan } from '@/lib/pacing';
import { fmtDuration } from '@/lib/fmt';

interface Props {
  plan: SwimLegPlan;
}

export function SwimLeg({ plan }: Props) {
  // Sighting note is operational — belongs in the cue list, not the philosophy kicker.
  const cuesWithSighting = [plan.sightingNote, ...plan.cues];

  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps text-swim">swim · 1,900 m</span>
        <span className="kicker text-ink-muted">smooth water, steady stroke</span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-6 items-start">
        <div className="md:col-span-1 space-y-3">
          <div className="data font-light text-display-lg leading-none tracking-tight text-ink">
            {fmtDuration(plan.totalSeconds)}
          </div>
          <div className="data text-h4 text-swim">{plan.pacePer100mLabel}</div>
          <p className="text-caption text-ink-muted max-w-xs">
            steady · sustainable · save the engine for the bike
          </p>
        </div>

        <ul className="md:col-span-2 space-y-2 border-l border-rule pl-6">
          {cuesWithSighting.map((c, i) => (
            <li key={i} className="flex items-baseline gap-3">
              <span className="caps text-ink-faint w-6 shrink-0">
                <span className="data not-italic">{String(i + 1).padStart(2, '0')}</span>
              </span>
              <span className="text-body text-ink-muted">{c}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

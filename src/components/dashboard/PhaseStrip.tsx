import type { Phase, PhaseProgress } from '@/lib/phase';
import { phaseFractions } from '@/lib/phase';

interface Props {
  phases: Phase[];
  progress: PhaseProgress;
}

export function PhaseStrip({ phases, progress }: Props) {
  const fractions = phaseFractions(phases);

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">phase</span>
        <span className="kicker text-ink-muted">
          {progress.state === 'in-phase' ? (
            <>
              {progress.phase.name.toLowerCase()} ·{' '}
              <span className="data not-italic text-ink">{Math.round(progress.pctThrough)}%</span>{' '}
              through
            </>
          ) : progress.state === 'pre-plan' ? (
            'plan has not started'
          ) : (
            'race day passed'
          )}
        </span>
      </header>

      <div className="flex gap-1 h-8">
        {phases.map((p, i) => {
          const isPast = i < progress.index;
          const isCurrent = i === progress.index && progress.state === 'in-phase';
          const fill = isPast ? 100 : isCurrent ? progress.pctThrough : 0;

          return (
            <div
              key={p.name}
              className="relative border border-rule overflow-hidden"
              style={{ flexBasis: `${fractions[i] * 100}%` }}
              title={`${p.name}: ${p.start} → ${p.end}`}
            >
              <div
                className={`h-full ${isCurrent ? 'bg-accent' : 'bg-ink-muted'}`}
                style={{ width: `${fill}%`, transition: 'width 600ms ease-out' }}
              />
            </div>
          );
        })}
      </div>

      <ul className="flex gap-1">
        {phases.map((p, i) => (
          <li
            key={p.name}
            className="caps text-ink-faint"
            style={{ flexBasis: `${fractions[i] * 100}%` }}
          >
            <span className={i === progress.index && progress.state === 'in-phase' ? 'text-accent' : ''}>
              {p.name}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

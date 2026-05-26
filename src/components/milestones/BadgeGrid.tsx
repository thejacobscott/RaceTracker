import { Lock } from 'lucide-react';
import type { BadgeDef, BadgeContext } from '@/lib/badges';
import { BADGES } from '@/lib/badges';

interface Props {
  context: BadgeContext;
}

export function BadgeGrid({ context }: Props) {
  const results = BADGES.map((def) => ({ def, ...def.criteria(context) }));
  const earned = results.filter((r) => r.earned).length;

  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps">badges</span>
        <span className="kicker text-ink-muted">
          <span className="data not-italic text-ink">{earned}</span> of{' '}
          <span className="data not-italic text-ink-muted">{results.length}</span> earned
        </span>
      </header>

      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {results.map(({ def, earned }) => (
          <li key={def.id}>
            <BadgeCard def={def} earned={earned} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function BadgeCard({ def, earned }: { def: BadgeDef; earned: boolean }) {
  return (
    <article
      className={`h-full min-h-[150px] flex flex-col gap-2 p-4 border ${
        earned ? 'border-accent' : 'border-dashed border-rule bg-paper-2/60'
      }`}
    >
      <header className="flex items-center justify-between">
        <span
          aria-hidden
          className={`w-7 h-7 flex items-center justify-center border ${
            earned ? 'bg-accent border-accent text-paper' : 'border-rule text-ink-faint'
          }`}
        >
          {earned ? (
            <span className="data text-[0.75rem] font-medium">✓</span>
          ) : (
            <Lock size={12} />
          )}
        </span>
        <span className={`caps ${earned ? 'text-accent' : 'text-ink-faint'}`}>
          {earned ? 'earned' : 'locked'}
        </span>
      </header>

      <div className="flex-1 flex flex-col gap-1.5">
        <h3
          className={`font-display text-[1.125rem] leading-tight ${
            earned ? 'text-ink' : 'text-ink-muted'
          }`}
        >
          {def.name}
        </h3>
        <p
          className={`text-caption italic font-display ${
            earned ? 'text-ink-muted' : 'text-ink-faint'
          }`}
        >
          {earned ? def.earnedLede : def.hint}
        </p>
      </div>
    </article>
  );
}

import { Check } from 'lucide-react';
import type { MilestoneDef, MilestoneContext } from '@/lib/milestones';
import { MILESTONES } from '@/lib/milestones';
import { fmtDate } from '@/lib/fmt';

interface Props {
  context: MilestoneContext;
}

export function JourneyMap({ context }: Props) {
  const results = MILESTONES.map((m) => {
    const r = m.check(context);
    return { def: m, complete: r.complete, date: r.date };
  });

  const completed = results.filter((r) => r.complete).length;

  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps">journey</span>
        <span className="kicker text-ink-muted">
          <span className="data not-italic text-ink">{completed}</span> of{' '}
          <span className="data not-italic text-ink-muted">{results.length}</span> milestones
        </span>
      </header>

      <ol className="relative pl-8 space-y-6">
        {/* vertical spine */}
        <div
          className="absolute left-3 top-2 bottom-2 w-px bg-rule"
          aria-hidden
        />

        {results.map(({ def, complete, date }, i) => (
          <Node key={def.id} def={def} complete={complete} date={date} index={i} />
        ))}
      </ol>
    </section>
  );
}

function Node({
  def,
  complete,
  date,
  index,
}: {
  def: MilestoneDef;
  complete: boolean;
  date?: string;
  index: number;
}) {
  return (
    <li className="relative flex items-start gap-4">
      {/* node dot */}
      <span
        aria-hidden
        className={`absolute -left-8 top-1.5 w-6 h-6 flex items-center justify-center border ${
          complete ? 'bg-accent border-accent text-paper' : 'bg-paper border-rule text-ink-faint'
        }`}
      >
        {complete ? (
          <Check size={12} strokeWidth={2.5} />
        ) : (
          <span className="caps text-kicker data not-italic">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
      </span>

      <div className="flex-1 flex flex-col gap-0.5 pb-2">
        <div className="flex items-baseline justify-between gap-4 flex-wrap">
          <span className={`text-body font-medium ${complete ? 'text-ink' : 'text-ink-muted'}`}>
            {def.label}
          </span>
          {complete && date && (
            <span className="font-display italic text-caption-lg text-ink-faint">
              {fmtDate(date)}
            </span>
          )}
        </div>
        <span className="text-caption text-ink-muted">{def.detail}</span>
      </div>
    </li>
  );
}

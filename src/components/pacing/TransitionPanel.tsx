import type { TransitionPlan } from '@/lib/pacing';
import { fmtDuration } from '@/lib/fmt';

interface Props {
  plan: TransitionPlan;
}

export function TransitionPanel({ plan }: Props) {
  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">{plan.label}</span>
        <span className="kicker text-ink-muted">
          target <span className="data not-italic text-ink">{fmtDuration(plan.seconds)}</span>
        </span>
      </header>

      <ol className="space-y-1.5">
        {plan.checklist.map((step, i) => (
          <li key={i} className="flex items-baseline gap-3">
            <span className="data text-ink-faint text-[0.8125rem] w-6 shrink-0">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="text-body text-ink-muted">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

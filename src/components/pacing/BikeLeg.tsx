import type { BikeLegPlan, BikeQuarter } from '@/lib/pacing';
import { fmtDuration } from '@/lib/fmt';

interface Props {
  plan: BikeLegPlan;
}

export function BikeLeg({ plan }: Props) {
  return (
    <section className="space-y-8">
      <header className="flex items-baseline justify-between">
        <span className="caps text-bike">bike · 56 mi · the day's #1 risk</span>
        <span className="kicker text-ink-muted">quartered pacing — discipline beats heroics</span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-6 items-start">
        <div className="md:col-span-1 space-y-3">
          <div className="data font-light text-[3.5rem] leading-none tracking-tight text-ink">
            {fmtDuration(plan.totalSeconds)}
          </div>
          <div className="data text-[1.25rem] text-bike">{plan.paceLabel}</div>
        </div>

        <ul className="md:col-span-2 space-y-2 border-l border-rule pl-6">
          {plan.cues.map((c, i) => (
            <li key={i} className="flex items-baseline gap-3">
              <span className="caps text-ink-faint w-6 shrink-0">
                <span className="data not-italic">{String(i + 1).padStart(2, '0')}</span>
              </span>
              <span className="text-body text-ink-muted">{c}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3 pt-2">
        <span className="caps text-ink-muted">four quarters</span>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 auto-rows-fr">
          {plan.quarters.map((q) => (
            <li key={q.id} className="contents">
              <Quarter quarter={q} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Quarter({ quarter }: { quarter: BikeQuarter }) {
  return (
    <article className="h-full min-h-[200px] flex flex-col gap-3 p-4 border border-rule">
      <header className="flex items-baseline justify-between">
        <span className="data text-ink text-[1.125rem] font-medium">{quarter.id}</span>
        <span className="caps text-ink-faint">
          <span className="data not-italic">{quarter.milesFrom}</span>–
          <span className="data not-italic">{quarter.milesTo}</span> mi
        </span>
      </header>

      <div className="flex flex-col gap-1.5 flex-1">
        <span className="caps text-ink-muted">{quarter.effortLabel}</span>
        <h4 className="font-display text-[1.125rem] leading-tight text-ink">{quarter.headline}</h4>
        <p className="text-caption text-ink-muted leading-relaxed">{quarter.strategy}</p>
      </div>
    </article>
  );
}

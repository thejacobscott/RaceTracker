import type { RunLegPlan } from '@/lib/pacing';
import { fmtDuration, IM703 } from '@/lib/fmt';

interface Props {
  plan: RunLegPlan;
}

interface Zone {
  id: 'open' | 'settle' | 'kick';
  label: string;
  headline: string;
  miles: string;
  effortLabel: string;
  width: number; // percent of total run distance
}

export function RunLeg({ plan }: Props) {
  const total = IM703.runMiles;
  const conservative = plan.conservativeMiles;
  const open = plan.openMiles;
  const middle = Math.max(0, total - conservative - open);

  const zones: Zone[] = [
    {
      id: 'open',
      label: `0 – ${conservative.toFixed(0)} mi`,
      headline: 'conservative open',
      miles: `${conservative.toFixed(0)} mi`,
      effortLabel: `+15–20s slower than goal`,
      width: (conservative / total) * 100,
    },
    {
      id: 'settle',
      label: `${conservative.toFixed(0)} – ${(conservative + middle).toFixed(0)} mi`,
      headline: 'settle to goal',
      miles: `${middle.toFixed(1)} mi`,
      effortLabel: plan.avgPaceLabel,
      width: (middle / total) * 100,
    },
    {
      id: 'kick',
      label: `${(conservative + middle).toFixed(0)} – ${total} mi`,
      headline: 'open if anything left',
      miles: `${open.toFixed(0)} mi`,
      effortLabel: 'never blow up early',
      width: (open / total) * 100,
    },
  ];

  return (
    <section className="space-y-8">
      <header className="flex items-baseline justify-between">
        <span className="caps text-run">run · 13.1 mi · negative split</span>
        <span className="kicker text-ink-muted">slow start, brave finish</span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-6 items-start">
        <div className="md:col-span-1 space-y-3">
          <div className="data font-light text-[3.5rem] leading-none tracking-tight text-ink">
            {fmtDuration(plan.totalSeconds)}
          </div>
          <div className="data text-[1.25rem] text-run">{plan.avgPaceLabel}</div>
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
        <span className="caps text-ink-muted">three zones · negative split</span>

        <div className="flex h-3 border border-rule">
          {zones.map((z) => (
            <div
              key={z.id}
              className={`h-full ${
                z.id === 'open' ? 'bg-run/30' : z.id === 'settle' ? 'bg-run/60' : 'bg-run'
              }`}
              style={{ width: `${z.width}%` }}
              aria-hidden
            />
          ))}
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3 auto-rows-fr">
          {zones.map((z) => (
            <li key={z.id} className="contents">
              <ZoneCard zone={z} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function ZoneCard({ zone }: { zone: Zone }) {
  return (
    <article className="h-full min-h-[140px] flex flex-col gap-2 p-4 border border-rule">
      <header className="flex items-baseline justify-between">
        <span className="caps text-ink-muted">{zone.label}</span>
        <span className="caps text-ink-faint">
          <span className="data not-italic">{zone.miles}</span>
        </span>
      </header>
      <h4 className="font-display text-[1.125rem] leading-tight text-ink">{zone.headline}</h4>
      <p className="text-caption italic font-display text-ink-muted">{zone.effortLabel}</p>
    </article>
  );
}

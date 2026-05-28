import type { Discipline, Session } from '@/lib/db';
import { fmtDistance, fmtDaysAgo } from '@/lib/fmt';

interface Props {
  sessions: Session[];
  today?: Date;
}

const DISCIPLINES: Array<{ key: Discipline; label: string; tint: string; swatch: string }> = [
  { key: 'swim', label: 'swim', tint: 'text-swim', swatch: 'bg-swim' },
  { key: 'bike', label: 'bike', tint: 'text-bike', swatch: 'bg-bike' },
  { key: 'run',  label: 'run',  tint: 'text-run',  swatch: 'bg-run'  },
];

const MS_PER_DAY = 86_400_000;

function isoNDaysAgo(today: Date, n: number): string {
  return new Date(today.getTime() - n * MS_PER_DAY).toISOString().slice(0, 10);
}

export function DisciplineRow({ sessions, today = new Date() }: Props) {
  const cutoff = isoNDaysAgo(today, 14);

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">disciplines</span>
        <span className="kicker text-ink-muted">last 14 days</span>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-8 sm:gap-y-0 sm:divide-x divide-rule">
        {DISCIPLINES.map((d, i) => {
          const recent = sessions.filter((s) => s.type === d.key && s.date >= cutoff);
          const total = recent.reduce((sum, s) => sum + s.distance, 0);
          const count = recent.length;
          const last = sessions
            .filter((s) => s.type === d.key)
            .map((s) => s.date)
            .sort()
            .pop();

          return (
            <div key={d.key} className={`flex flex-col gap-2 ${i > 0 ? 'sm:pl-6' : ''}`}>
              <span className={`caps inline-flex items-center gap-2 ${d.tint}`}>
                <span className={`inline-block w-3 h-2 ${d.swatch}`} aria-hidden="true" />
                {d.label}
              </span>

              <div className="data text-h2-sm font-light text-ink">
                {count === 0 ? '—' : fmtDistance(d.key, total)}
              </div>

              <div className="flex items-baseline gap-4 text-caption text-ink-muted">
                <span>
                  <span className="data text-ink">{count}</span> {count === 1 ? 'session' : 'sessions'}
                </span>
                <span>·</span>
                <span className="italic">
                  {last ? fmtDaysAgo(last, today) : 'never'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

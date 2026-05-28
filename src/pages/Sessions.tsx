import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { Discipline, Session } from '@/lib/db';
import { useSessions } from '@/lib/hooks';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { LogWorkoutModal } from '@/components/log/LogWorkoutModal';
import { fmtDistance, fmtDuration, fmtDate } from '@/lib/fmt';

const FILTERS: Array<{ key: Discipline | 'all'; label: string; tint: string }> = [
  { key: 'all',      label: 'all',      tint: 'text-ink' },
  { key: 'swim',     label: 'swim',     tint: 'text-swim' },
  { key: 'bike',     label: 'bike',     tint: 'text-bike' },
  { key: 'run',      label: 'run',      tint: 'text-run' },
  { key: 'brick',    label: 'brick',    tint: 'text-brick' },
  { key: 'strength', label: 'strength', tint: 'text-strength' },
];

const TINT: Record<Discipline, string> = {
  swim: 'text-swim',
  bike: 'text-bike',
  run: 'text-run',
  brick: 'text-brick',
  strength: 'text-strength',
};

const MONTH_LABEL = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

export default function Sessions() {
  const sessions = useSessions();
  const [modalState, setModalState] = useState<
    | { mode: 'closed' }
    | { mode: 'new' }
    | { mode: 'edit'; session: Session }
  >({ mode: 'closed' });
  const [filter, setFilter] = useState<Discipline | 'all'>('all');

  const filtered = useMemo(() => {
    return filter === 'all' ? sessions : sessions.filter((s) => s.type === filter);
  }, [sessions, filter]);

  const grouped = useMemo(() => groupByMonth(filtered), [filtered]);

  return (
    <>
      <article className="space-y-16">
        <SectionLabel numeral="II" title="Sessions" kicker="every workout, every week" />

        <header className="flex items-center justify-between gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => setModalState({ mode: 'new' })}
            className="inline-flex items-center gap-2 px-4 py-2 bg-ink text-paper caps hover:bg-accent whitespace-nowrap"
          >
            <Plus size={14} />
            log session
          </button>

          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {FILTERS.map((f) => {
              const selected = filter === f.key;
              return (
                <li key={f.key}>
                  <button
                    type="button"
                    onClick={() => setFilter(f.key)}
                    className={`caps transition-colors hover:underline focus-visible:underline underline-offset-4 decoration-rule ${
                      selected ? 'text-ink' : 'text-ink-faint hover:text-ink-muted'
                    }`}
                    aria-pressed={selected}
                  >
                    {f.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </header>

        {sessions.length === 0 ? (
          <EmptyState />
        ) : filtered.length === 0 ? (
          <div className="py-8 space-y-3">
            <p className="font-display italic text-ink-muted text-lede-lg">
              No {filter} sessions yet.
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="caps text-ink-muted hover:text-ink underline decoration-accent underline-offset-4"
            >
              show all sessions
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {grouped.map(({ monthKey, monthLabel, items }) => (
              <section key={monthKey} className="space-y-3">
                <header className="flex items-baseline justify-between border-b border-rule pb-2">
                  <span className="caps text-ink">{monthLabel}</span>
                  <span className="kicker text-ink-faint">
                    <span className="data not-italic text-ink-muted">{items.length}</span>{' '}
                    {items.length === 1 ? 'session' : 'sessions'}
                  </span>
                </header>

                <ul className="divide-y divide-rule">
                  {items.map((s) => (
                    <SessionRow
                      key={s.id}
                      session={s}
                      onEdit={() => setModalState({ mode: 'edit', session: s })}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </article>

      {modalState.mode !== 'closed' && (
        <LogWorkoutModal
          onClose={() => setModalState({ mode: 'closed' })}
          editing={modalState.mode === 'edit' ? modalState.session : undefined}
        />
      )}
    </>
  );
}

function SessionRow({ session, onEdit }: { session: Session; onEdit: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onEdit}
        className="group w-full py-3 grid grid-cols-12 gap-4 items-baseline text-left hover:bg-paper-2"
      >
        <span className={`caps col-span-2 ${TINT[session.type]}`}>{session.type}</span>
        <span className="data col-span-3 text-ink">
          {fmtDistance(session.type, session.distance)}
        </span>
        <span className="data col-span-2 text-ink-muted">{fmtDuration(session.duration)}</span>
        <span className="col-span-3 text-caption text-ink-muted truncate">
          {session.notes ?? ''}
        </span>
        <span className="font-display italic col-span-2 text-right text-ink-muted text-caption-lg">
          {fmtDate(session.date)}
        </span>
      </button>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="py-12 max-w-reading space-y-3">
      <p className="font-display italic text-h4 text-ink-muted">
        Your log is empty.
      </p>
      <p className="text-body text-ink-muted">
        Click <span className="caps text-ink">log session</span> above to record your first
        workout. Paste an Apple Watch share at the top of the form to pre-fill the fields.
      </p>
    </div>
  );
}

function groupByMonth(sessions: Session[]) {
  const groups = new Map<string, { monthKey: string; monthLabel: string; items: Session[] }>();
  for (const s of sessions) {
    const key = s.date.slice(0, 7); // YYYY-MM
    if (!groups.has(key)) {
      const label = MONTH_LABEL.format(new Date(s.date + 'T00:00:00'));
      groups.set(key, { monthKey: key, monthLabel: label, items: [] });
    }
    groups.get(key)!.items.push(s);
  }
  // Sessions hook already sorts by date desc, so each group's items are in order.
  return Array.from(groups.values());
}

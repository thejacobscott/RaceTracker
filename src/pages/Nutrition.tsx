import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { RaceNutritionLog, Session } from '@/lib/db';
import { useNutrition, useSessions } from '@/lib/hooks';
import {
  GUT_FEEL_COLORS,
  GUT_FEEL_LABELS,
  ridesNeedingNutrition,
  rideMiles,
} from '@/lib/nutrition';
import { fmtDate } from '@/lib/fmt';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { BikeNutritionLogModal } from '@/components/nutrition/BikeNutritionLogModal';
import { NutritionTrend } from '@/components/nutrition/NutritionTrend';

export default function Nutrition() {
  const sessions = useSessions();
  const logs = useNutrition();
  const [modal, setModal] = useState<
    | { mode: 'closed' }
    | { mode: 'new'; defaultSessionId?: string }
    | { mode: 'edit'; log: RaceNutritionLog }
  >({ mode: 'closed' });

  const needsLogging = useMemo(
    () => ridesNeedingNutrition(sessions, logs),
    [sessions, logs],
  );

  const sortedLogs = useMemo(() => {
    const sessionById = new Map(sessions.map((s) => [s.id, s]));
    return [...logs].sort((a, b) => {
      const da = sessionById.get(a.rideSessionId)?.date ?? '';
      const db = sessionById.get(b.rideSessionId)?.date ?? '';
      return da < db ? 1 : -1;
    });
  }, [logs, sessions]);

  return (
    <>
      <article className="space-y-16">
        <SectionLabel
          numeral="VIII"
          title="Bike Nutrition"
          kicker="dial in 60–90 g carbs per hour at 5/5 gut by peak"
        />

        <header className="flex items-center justify-between gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => setModal({ mode: 'new' })}
            className="inline-flex items-center gap-2 px-4 py-2 bg-ink text-paper caps hover:bg-accent whitespace-nowrap"
          >
            <Plus size={14} />
            log nutrition
          </button>
          <span className="kicker text-ink-muted">
            <span className="data not-italic text-ink">{logs.length}</span>{' '}
            {logs.length === 1 ? 'log' : 'logs'} ·{' '}
            <span className="data not-italic text-ink">{needsLogging.length}</span> long ride
            {needsLogging.length === 1 ? '' : 's'} unlogged
          </span>
        </header>

        {needsLogging.length > 0 && (
          <NeedsLoggingPrompt
            rides={needsLogging}
            onOpen={(sessionId) => setModal({ mode: 'new', defaultSessionId: sessionId })}
          />
        )}

        <hr className="hairline" />

        <NutritionTrend logs={logs} sessions={sessions} />

        <hr className="hairline" />

        <HistoryList logs={sortedLogs} sessions={sessions} onEdit={(log) => setModal({ mode: 'edit', log })} />
      </article>

      {modal.mode !== 'closed' && (
        <BikeNutritionLogModal
          sessions={sessions}
          defaultSessionId={modal.mode === 'new' ? modal.defaultSessionId : undefined}
          editing={modal.mode === 'edit' ? modal.log : undefined}
          onClose={() => setModal({ mode: 'closed' })}
        />
      )}
    </>
  );
}

function NeedsLoggingPrompt({
  rides,
  onOpen,
}: {
  rides: Session[];
  onOpen: (sessionId: string) => void;
}) {
  return (
    <section className="border-l-2 border-accent pl-4 py-2 space-y-3 mb-8">
      <header className="flex items-baseline justify-between">
        <span className="caps text-accent">rides awaiting nutrition logs</span>
        <span className="kicker text-ink-muted">≥40 mi · log it while it's fresh</span>
      </header>
      <ul className="space-y-2">
        {rides.slice(0, 5).map((s) => (
          <li key={s.id} className="flex items-baseline justify-between gap-4">
            <span className="flex items-baseline gap-3">
              <span className="caps text-ink-faint w-20 shrink-0">{fmtDate(s.date)}</span>
              <span className="data text-ink">{rideMiles(s).toFixed(1)} mi</span>
              <span className="caps text-ink-faint">{s.type}</span>
            </span>
            <button
              type="button"
              onClick={() => onOpen(s.id)}
              className="caps text-ink-muted hover:text-accent"
            >
              log →
            </button>
          </li>
        ))}
        {rides.length > 5 && (
          <li className="caps text-ink-faint italic font-display pl-[5.25rem]">
            and <span className="data not-italic text-ink-muted">{rides.length - 5}</span> more
          </li>
        )}
      </ul>
    </section>
  );
}

function HistoryList({
  logs,
  sessions,
  onEdit,
}: {
  logs: RaceNutritionLog[];
  sessions: Session[];
  onEdit: (l: RaceNutritionLog) => void;
}) {
  const sessionById = new Map(sessions.map((s) => [s.id, s]));

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">history</span>
        <span className="kicker text-ink-muted">most recent first</span>
      </header>

      {logs.length === 0 ? (
        <p className="font-display italic text-ink-muted text-lede-lg py-8">
          Nothing logged yet. Click <span className="caps text-ink">log nutrition</span> above
          after your next long ride.
        </p>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
          {logs.map((l) => {
            const s = sessionById.get(l.rideSessionId);
            return (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => onEdit(l)}
                  className="group w-full py-3 grid grid-cols-12 gap-4 items-baseline text-left hover:bg-paper-2"
                >
                  <span className="font-display italic col-span-3 text-ink-muted text-caption-lg">
                    {s ? fmtDate(s.date) : '—'}
                  </span>
                  <span className="data col-span-2 text-ink">{l.carbsPerHour} g/h</span>
                  <span className="data col-span-2 text-ink-muted">{l.fluidPerHour} mL/h</span>
                  <span className="col-span-4 caps inline-flex items-center gap-2">
                    <span
                      className="inline-block w-2 h-2 rounded-full"
                      style={{ background: GUT_FEEL_COLORS[l.gutFeel] }}
                      aria-hidden
                    />
                    <span style={{ color: GUT_FEEL_COLORS[l.gutFeel] }}>
                      <span className="data not-italic">{l.gutFeel}</span> {GUT_FEEL_LABELS[l.gutFeel]}
                    </span>
                  </span>
                  <span className="col-span-1 caps text-ink-faint text-right group-hover:text-accent transition-colors">edit</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

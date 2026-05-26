import type { Session } from '@/lib/db';
import { startOfWeek, toISODate, fmtHours } from '@/lib/fmt';

interface Props {
  sessions: Session[];
  today?: Date;
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TINT: Record<Session['type'], string> = {
  swim: 'bg-swim',
  bike: 'bg-bike',
  run: 'bg-run',
  brick: 'bg-brick',
  strength: 'bg-strength',
};

export function ThisWeek({ sessions, today = new Date() }: Props) {
  const mon = startOfWeek(today);
  const todayIso = toISODate(today);

  const days = DAY_LABELS.map((label, i) => {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    const iso = toISODate(d);
    const dayOf = sessions.filter((s) => s.date === iso);
    return { label, iso, isToday: iso === todayIso, sessions: dayOf };
  });

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">this week</span>
        <span className="kicker text-ink-muted">
          {days.reduce((sum, d) => sum + d.sessions.length, 0) === 0
            ? 'nothing logged yet'
            : `${days.reduce((sum, d) => sum + d.sessions.length, 0)} logged`}
        </span>
      </header>

      <ol className="grid grid-cols-7 gap-2">
        {days.map((d) => (
          <li
            key={d.iso}
            className={`flex flex-col gap-2 p-3 border ${
              d.isToday ? 'border-accent' : 'border-rule'
            }`}
          >
            <div className="flex items-baseline justify-between">
              <span className={`caps ${d.isToday ? 'text-accent' : 'text-ink-faint'}`}>
                {d.label}
              </span>
              <span className="data text-[0.75rem] text-ink-muted">
                {d.iso.slice(8)}
              </span>
            </div>

            <ul className="space-y-1 min-h-[2.5rem]">
              {d.sessions.length === 0 ? (
                <li className="text-ink-faint font-display italic text-[0.8125rem]">—</li>
              ) : (
                d.sessions.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center gap-2 text-[0.8125rem] text-ink-muted"
                  >
                    <span className={`inline-block w-2 h-2 ${TINT[s.type]}`} aria-hidden />
                    <span className="data">{fmtHours(s.duration)}</span>
                  </li>
                ))
              )}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

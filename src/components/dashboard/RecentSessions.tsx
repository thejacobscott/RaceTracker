import { Link } from 'react-router-dom';
import type { Session } from '@/lib/db';
import { fmtDistance, fmtDuration, fmtDaysAgo, fmtDate } from '@/lib/fmt';

interface Props {
  sessions: Session[];
  limit?: number;
}

const TINT: Record<Session['type'], string> = {
  swim: 'text-swim',
  bike: 'text-bike',
  run: 'text-run',
  brick: 'text-brick',
  strength: 'text-strength',
};

export function RecentSessions({ sessions, limit = 8 }: Props) {
  const recent = sessions.slice(0, limit);

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">recent</span>
        <Link to="/sessions" className="kicker text-ink-muted hover:text-ink">
          view all →
        </Link>
      </header>

      {recent.length === 0 ? (
        <p className="font-display italic text-ink-muted text-lede-lg py-8">
          Your log is empty. The first session you record will land here.
        </p>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
          {recent.map((s) => (
            <li key={s.id} className="py-3">
              <div className="grid grid-cols-12 gap-4 items-baseline">
                <span className={`caps col-span-2 ${TINT[s.type]}`}>{s.type}</span>
                <span className="data col-span-3 text-ink">{fmtDistance(s.type, s.distance)}</span>
                <span className="data col-span-3 text-ink-muted">{fmtDuration(s.duration)}</span>
                <span className="font-display italic col-span-4 text-right text-ink-muted text-caption-lg">
                  {fmtDaysAgo(s.date)} <span className="text-ink-faint">· {fmtDate(s.date)}</span>
                </span>
              </div>
              {s.notes && (
                <p className="text-caption text-ink-muted mt-1 pl-[16.6667%] line-clamp-1">
                  {s.notes}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

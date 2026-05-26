import type { Session } from '@/lib/db';

interface Props {
  sessions: Session[];
  today?: Date;
}

const MS_PER_DAY = 86_400_000;

function daysSinceLastSwim(sessions: Session[], today: Date): number | null {
  const swims = sessions.filter((s) => s.type === 'swim');
  if (swims.length === 0) return null;
  const mostRecent = swims.map((s) => s.date).reduce((a, b) => (b > a ? b : a));
  const target = new Date(mostRecent + 'T00:00:00');
  const todayMidnight = new Date(today);
  todayMidnight.setHours(0, 0, 0, 0);
  return Math.round((todayMidnight.getTime() - target.getTime()) / MS_PER_DAY);
}

export function SwimAlert({ sessions, today = new Date() }: Props) {
  const days = daysSinceLastSwim(sessions, today);

  // Never swum: show a strong nudge.
  // Swum recently (<=5 days): no alert needed, return null.
  if (days !== null && days <= 5) return null;

  const urgent = days === null || days > 10;

  return (
    <section
      className={
        urgent
          ? 'border-l-2 border-accent pl-4 py-2'
          : 'border-t border-b border-rule py-6 px-1'
      }
    >
      <div className="flex items-baseline justify-between gap-6 flex-wrap">
        <div className="flex flex-col gap-1">
          <span className={`caps ${urgent ? 'text-accent' : 'text-ink-muted'}`}>swim alert</span>
          <span className="font-display italic text-[1.25rem] text-ink">
            {days === null
              ? 'no swims logged yet'
              : days === 1
              ? '1 day since the pool — fine for now'
              : `${days} days since the pool`}
          </span>
        </div>
        <p className="text-caption text-ink-muted max-w-xs">
          Swim is the highest-risk limiter. Two short sessions a week keep the engine warm.
        </p>
      </div>
    </section>
  );
}

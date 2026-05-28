import type { StreakResult } from '@/lib/streaks';

interface Props {
  streaks: StreakResult[];
}

export function StreakDisplay({ streaks }: Props) {
  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps">streaks</span>
        <span className="kicker text-ink-muted">current · best ever</span>
      </header>

      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {streaks.map((s) => (
          <li key={s.key}>
            <StreakCard streak={s} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function StreakCard({ streak }: { streak: StreakResult }) {
  const matchesBest = streak.current > 0 && streak.current === streak.best;
  return (
    <article className="spec-card h-full min-h-[160px] flex flex-col gap-3">
      <header className="flex flex-col gap-0.5">
        <span className="caps text-ink-muted">{streak.label}</span>
        <span className="text-caption italic font-display text-ink-faint">{streak.detail}</span>
      </header>

      <div className="flex-1 flex items-baseline gap-4">
        <div className="flex flex-col gap-0">
          <span
            className={`data font-light text-display-md leading-none ${
              matchesBest ? 'text-accent' : 'text-ink'
            }`}
          >
            {streak.current}
          </span>
          <span className="caps text-ink-faint">current</span>
        </div>
        <span className="text-ink-faint" aria-hidden="true">·</span>
        <div className="flex flex-col gap-0">
          <span
            className={`data font-light text-display-md leading-none ${
              matchesBest ? 'text-accent' : 'text-ink-muted'
            }`}
          >
            {streak.best}
          </span>
          <span className="caps text-ink-faint">best</span>
        </div>
      </div>

      <footer className="text-caption text-ink-faint pt-2 border-t border-rule">
        {streak.unit}
      </footer>
    </article>
  );
}

import type { Session } from '@/lib/db';
import { detectPRs, type PRRecord } from '@/lib/prs';
import { fmtDate } from '@/lib/fmt';

interface Props {
  sessions: Session[];
}

export function PRsBoard({ sessions }: Props) {
  const prs = detectPRs(sessions);

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">personal records</span>
        <span className="kicker text-ink-muted">auto-detected from your log</span>
      </header>

      <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {prs.map((pr) => (
          <PRCard key={pr.category} pr={pr} />
        ))}
      </ul>
    </section>
  );
}

function PRCard({ pr }: { pr: PRRecord }) {
  const earned = pr.value > 0;
  return (
    <li
      className={`border p-4 flex flex-col gap-1.5 ${
        earned ? 'border-rule' : 'border-dashed border-rule bg-paper-2/60'
      }`}
    >
      <span className="caps text-ink-faint">{pr.label}</span>
      <span
        className={`data text-[1.5rem] font-medium ${earned ? 'text-ink' : 'text-ink-faint'}`}
      >
        {pr.formatted}
      </span>
      <span className="font-display italic text-[0.875rem] text-ink-faint">
        {pr.date ? fmtDate(pr.date) : 'unearned'}
      </span>
    </li>
  );
}

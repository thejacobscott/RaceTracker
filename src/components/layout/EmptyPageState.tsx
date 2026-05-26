import type { ReactNode } from 'react';

interface EmptyPageStateProps {
  /** Optional short caps label above the message — e.g. "race-day pacing". */
  kicker?: string;
  /** Body content. Pass a `.empty-state` paragraph and any CTAs. */
  children: ReactNode;
}

/**
 * Shared page-level empty-state shell. Renders inside an article and
 * reserves ≥60vh of vertical space so the layout feels intentional —
 * not a half-rendered page.
 *
 * Use for "you haven't set up X yet, here's what to do" pages (e.g. Pacing
 * before a race is selected, Analytics before sessions are logged).
 *
 * Inline "no data yet" empty states within a list section should use the
 * `.empty-state` class directly instead — they don't need the page shell.
 */
export function EmptyPageState({ kicker, children }: EmptyPageStateProps) {
  return (
    <article className="min-h-[60vh] flex flex-col items-center justify-center gap-6 text-center px-6">
      {kicker && <span className="caps text-ink-muted">{kicker}</span>}
      {children}
    </article>
  );
}

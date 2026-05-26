/**
 * Shared page-level loading shell. Renders inside the page article with
 * the same vertical reservation as a populated page, so the cream paper
 * doesn't flash empty at the top-left and the layout doesn't shift when
 * content lands.
 *
 * Use this for the half-second window between mount and the first
 * `useLiveQuery` resolve. Inline "no data yet" states use the
 * `.empty-state` class within their own section instead.
 */
export function PageLoading() {
  return (
    <article
      className="min-h-[60vh] flex items-center justify-center"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="caps text-ink-faint animate-pulse">loading</span>
    </article>
  );
}

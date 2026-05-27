import { SectionLabel } from './SectionLabel';

interface PageStubProps {
  numeral: string;
  title: string;
  lede: string;
  buildsIn: string;
}

/**
 * Placeholder used by every route during step 1. Each stub demonstrates the
 * editorial type system (kicker → hero serif → mono caption) so we can verify
 * the visual feel before features land.
 */
export function PageStub({ numeral, title, lede, buildsIn }: PageStubProps) {
  return (
    <article className="space-y-12">
      <SectionLabel numeral={numeral} title={title} kicker="placeholder" />

      <h1 className="font-display font-light text-display-lg leading-[1.05] tracking-tight max-w-reading">
        {lede}
      </h1>

      <hr className="hairline" />

      <p className="caps text-ink-faint">
        builds in step <span className="data text-ink-muted">{buildsIn}</span>
      </p>
    </article>
  );
}

import type { ReadinessResult } from '@/lib/readiness';

interface Props {
  result: ReadinessResult;
}

const COMPONENTS: Array<{ key: keyof ReadinessResult['components']; label: string }> = [
  { key: 'volume',  label: 'volume'  },
  { key: 'swim',    label: 'swim'    },
  { key: 'bike',    label: 'bike'    },
  { key: 'run',     label: 'run'     },
  { key: 'bricks',  label: 'bricks'  },
  { key: 'recency', label: 'recency' },
];

export function ReadinessScore({ result }: Props) {
  const { score, caption, components } = result;

  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps">readiness</span>
        <span className="kicker text-ink-muted">{caption}</span>
      </header>

      <div className="flex items-baseline gap-8 flex-wrap">
        <span className="data font-light text-[6rem] leading-none tracking-tight">{score}</span>
        <span className="caps text-ink-faint">out of 100</span>
      </div>

      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-10 gap-y-4 pt-2">
        {COMPONENTS.map((c) => {
          const v = components[c.key];
          return (
            <li key={c.key} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <span className="caps text-ink-faint">{c.label}</span>
                <span className="data text-[0.8125rem] text-ink-muted">{v}</span>
              </div>
              <div className="h-[2px] bg-rule">
                <div
                  className="h-full bg-accent"
                  style={{ width: `${v}%`, transition: 'width 500ms ease-out' }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

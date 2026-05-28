import type { GearItem } from '@/lib/db';
import { computeCosts } from '@/lib/gear';

interface Props {
  items: GearItem[];
}

const fmtMoney = (n: number) => `$${Math.round(n).toLocaleString()}`;

export function CostDashboard({ items }: Props) {
  const cost = computeCosts(items);

  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps">cost dashboard</span>
        <span className="kicker text-ink-muted">across {cost.count} item{cost.count === 1 ? '' : 's'}</span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-y-6 gap-x-10">
        <Stat label="total spend" value={fmtMoney(cost.total)} accent />
        <Stat label="average" value={cost.count ? fmtMoney(cost.average) : '—'} />
        <Stat
          label="biggest purchase"
          value={cost.biggest ? fmtMoney(cost.biggest.cost) : '—'}
          caption={cost.biggest?.name}
        />
        <Stat label="categories" value={String(cost.byCategory.length)} />
      </div>

      {cost.byCategory.length > 0 && (
        <ul className="pt-4 border-t border-rule grid grid-cols-2 md:grid-cols-4 gap-y-2 gap-x-10">
          {cost.byCategory.map(({ category, total }) => (
            <li key={category} className="flex items-baseline justify-between">
              <span className="caps text-ink-faint">{category}</span>
              <span className="data text-caption-lg text-ink-muted">{fmtMoney(total)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Stat({
  label,
  value,
  caption,
  accent,
}: {
  label: string;
  value: string;
  caption?: string;
  accent?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <span className="caps text-ink-faint">{label}</span>
      <span
        className={`data text-h2-sm font-light leading-none ${
          accent ? 'text-accent' : 'text-ink'
        }`}
      >
        {value}
      </span>
      {caption && (
        <span className="hidden md:block font-display italic text-caption text-ink-faint line-clamp-1 break-words">
          {caption}
        </span>
      )}
    </div>
  );
}

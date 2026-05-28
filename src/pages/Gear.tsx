import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { GearItem } from '@/lib/db';
import { useGear, useSessions } from '@/lib/hooks';
import { computeAllGear } from '@/lib/gear';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { CostDashboard } from '@/components/gear/CostDashboard';
import { GearCard } from '@/components/gear/GearCard';
import { GearForm } from '@/components/gear/GearForm';

type Filter = 'all' | 'active' | 'retired' | GearItem['type'];

const PRIMARY_FILTERS: Filter[] = ['all', 'active', 'retired'];

const TYPE_FILTERS: GearItem['type'][] = [
  'bike',
  'shoes',
  'wetsuit',
  'helmet',
  'goggles',
  'apparel',
  'nutrition',
  'other',
];

export default function Gear() {
  const gear = useGear();
  const sessions = useSessions();
  const [filter, setFilter] = useState<Filter>('all');
  const [modal, setModal] = useState<
    | { mode: 'closed' }
    | { mode: 'new' }
    | { mode: 'edit'; item: GearItem }
  >({ mode: 'closed' });

  const computed = useMemo(() => computeAllGear(gear, sessions), [gear, sessions]);

  const filtered = useMemo(() => {
    return computed.filter((g) => {
      if (filter === 'all') return true;
      if (filter === 'active') return !g.item.retired;
      if (filter === 'retired') return !!g.item.retired;
      return g.item.type === filter;
    });
  }, [computed, filter]);

  return (
    <>
      <article className="space-y-16">
        <SectionLabel
          numeral="IV"
          title="Gear Locker"
          kicker="everything in service, with the wear-and-tear story"
        />

        <CostDashboard items={gear} />

        <hr className="hairline" />

        <section className="space-y-6">
          <header className="flex items-center justify-between gap-4 flex-wrap">
            <button
              type="button"
              onClick={() => setModal({ mode: 'new' })}
              className="inline-flex items-center gap-2 px-4 py-2 bg-ink text-paper caps hover:bg-accent whitespace-nowrap"
            >
              <Plus size={14} />
              add gear
            </button>

            <div className="flex items-baseline gap-x-6 gap-y-2 flex-wrap">
              {PRIMARY_FILTERS.map((f) => (
                <FilterButton
                  key={f}
                  active={filter === f}
                  onClick={() => setFilter(f)}
                  label={f}
                />
              ))}
              <div
                className="flex items-baseline gap-x-6 gap-y-2 flex-wrap border-l border-rule pl-6 ml-2"
                role="group"
                aria-label="filter by type"
              >
                {TYPE_FILTERS.map((f) => (
                  <FilterButton
                    key={f}
                    active={filter === f}
                    onClick={() => setFilter(f)}
                    label={f}
                  />
                ))}
              </div>
            </div>
          </header>

          {gear.length === 0 ? (
            <EmptyState />
          ) : filtered.length === 0 ? (
            <p className="font-display italic text-ink-muted text-lede-lg py-8">
              No {filter} gear yet.
            </p>
          ) : (
            <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-fr">
              {filtered.map((g) => (
                <li key={g.item.id} className="contents">
                  <GearCard
                    computed={g}
                    onEdit={() => setModal({ mode: 'edit', item: g.item })}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </article>

      {modal.mode !== 'closed' && (
        <GearForm
          onClose={() => setModal({ mode: 'closed' })}
          editing={modal.mode === 'edit' ? modal.item : undefined}
        />
      )}
    </>
  );
}

function FilterButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`caps transition-colors hover:underline focus-visible:underline underline-offset-4 decoration-rule ${
        active ? 'text-ink' : 'text-ink-faint hover:text-ink-muted'
      }`}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}

function EmptyState() {
  return (
    <div className="py-12 max-w-reading space-y-3">
      <p className="font-display italic text-h4 text-ink-muted">
        Your locker is empty.
      </p>
      <p className="text-body text-ink-muted">
        Click <span className="caps text-ink">add gear</span> above to start tracking. Shoes
        count miles, the bike counts miles since last service, and wetsuits count open-water
        uses. Everything else is straight inventory.
      </p>
    </div>
  );
}

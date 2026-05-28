import {
  Apple,
  Bike,
  Eye,
  Footprints,
  HardHat,
  Package,
  Shirt,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import type { GearItem } from '@/lib/db';
import type { GearComputed, GearStatus } from '@/lib/gear';
import { fmtDate } from '@/lib/fmt';

const ICONS: Record<GearItem['type'], LucideIcon> = {
  bike: Bike,
  shoes: Footprints,
  wetsuit: Waves,
  helmet: HardHat,
  goggles: Eye,
  apparel: Shirt,
  nutrition: Apple,
  other: Package,
};

const STATUS_STYLE: Record<GearStatus, { dot: string; text: string }> = {
  fine:    { dot: 'bg-ok',        text: 'text-ok' },
  warn:    { dot: 'bg-warn',      text: 'text-warn' },
  replace: { dot: 'bg-danger',    text: 'text-danger' },
  retired: { dot: 'bg-ink-faint', text: 'text-ink-faint' },
};

interface Props {
  computed: GearComputed;
  onEdit: () => void;
}

export function GearCard({ computed, onEdit }: Props) {
  const { item, usage, unit, limit, usagePct, daysOwned, status, statusLabel } = computed;
  const Icon = ICONS[item.type];
  const tints = STATUS_STYLE[status];

  return (
    <button
      type="button"
      onClick={onEdit}
      className={`spec-card h-full min-h-[200px] flex flex-col gap-3 text-left transition-colors hover:border-ink-muted ${
        status === 'retired' ? 'opacity-60' : ''
      }`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Icon size={20} className="text-ink-muted" />
          <div className="flex flex-col">
            <span className="text-body font-medium text-ink leading-tight">{item.name}</span>
            <span className="caps text-ink-faint">{item.type}</span>
          </div>
        </div>
        <span className={`flex items-center gap-1.5 caps ${tints.text}`}>
          <span className={`inline-block w-1.5 h-1.5 rounded-full ${tints.dot}`} aria-hidden />
          {statusLabel}
        </span>
      </header>

      <div className="flex-1 flex flex-col justify-center">
        {unit ? (
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <span className="data text-h3-lg font-light text-ink">
                {unit === 'mi'
                  ? `${Math.round(usage).toLocaleString()} mi`
                  : `${usage.toLocaleString()} ${usage === 1 ? 'use' : 'uses'}`}
              </span>
              {limit && (
                <span className="caps text-ink-faint">
                  of <span className="data not-italic text-ink-muted">{limit.toLocaleString()}</span>
                </span>
              )}
            </div>
            {usagePct !== undefined && (
              <div className="h-[2px] bg-rule">
                <div
                  className={`h-full ${tints.dot}`}
                  style={{
                    width: `${Math.min(100, usagePct)}%`,
                    transition: 'width 500ms ease-out',
                  }}
                />
              </div>
            )}
          </div>
        ) : (
          <span className="font-display italic text-ink-faint text-body">
            inventory only
          </span>
        )}
      </div>

      <footer className="flex items-baseline justify-between text-caption pt-2 border-t border-rule">
        <span className="text-ink-muted">
          {item.purchaseDate
            ? `since ${fmtDate(item.purchaseDate)}`
            : daysOwned > 0
            ? `${daysOwned} days`
            : 'new'}
        </span>
        {item.cost != null && (
          <span className="data text-ink-faint">${item.cost.toLocaleString()}</span>
        )}
      </footer>
    </button>
  );
}

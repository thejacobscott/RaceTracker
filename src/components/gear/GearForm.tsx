import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  Apple,
  Bike,
  Eye,
  Footprints,
  HardHat,
  Package,
  Shirt,
  Waves,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { GearItem } from '@/lib/db';
import { db } from '@/lib/db';
import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { useFocusTrap } from '@/lib/useFocusTrap';

interface Props {
  onClose: () => void;
  editing?: GearItem;
}

interface FormState {
  type: GearItem['type'];
  name: string;
  brand: string;
  cost: string;
  purchaseDate: string;
  startingMiles: string;
  replaceAtMiles: string;
  serviceIntervalMiles: string;
  lastServicedAt: string;
  uses: string;
  notes: string;
  retired: boolean;
}

const TYPE_CARDS: Array<{ type: GearItem['type']; icon: LucideIcon; label: string }> = [
  { type: 'bike',      icon: Bike,       label: 'bike' },
  { type: 'shoes',     icon: Footprints, label: 'shoes' },
  { type: 'wetsuit',   icon: Waves,      label: 'wetsuit' },
  { type: 'helmet',    icon: HardHat,    label: 'helmet' },
  { type: 'goggles',   icon: Eye,        label: 'goggles' },
  { type: 'apparel',   icon: Shirt,      label: 'apparel' },
  { type: 'nutrition', icon: Apple,      label: 'nutrition' },
  { type: 'other',     icon: Package,    label: 'other' },
];

const baseInput =
  'w-full bg-paper-2 border border-rule px-2 py-1.5 text-body data focus:border-accent focus:outline-none';

export function GearForm({ onClose, editing }: Props) {
  const [form, setForm] = useState<FormState>(() =>
    editing ? itemToForm(editing) : blankForm(),
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const handleSave = async (e?: FormEvent) => {
    e?.preventDefault();
    const item = formToItem(form, editing?.id);
    await db.gear.put(item);
    onClose();
  };

  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (!editing) return;
    setConfirmDelete(true);
  };

  const performDelete = async () => {
    if (!editing) return;
    await db.gear.delete(editing.id);
    setConfirmDelete(false);
    onClose();
  };

  const showShoes = form.type === 'shoes';
  const showBike = form.type === 'bike';
  const showWetsuit = form.type === 'wetsuit';
  const trapRef = useFocusTrap<HTMLDivElement>(true);

  return (
    <div
      className="fixed inset-0 z-50 bg-paper/85 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gear-modal-title"
    >
      <div
        ref={trapRef}
        className="my-8 md:my-12 mx-4 md:mx-auto md:max-w-[640px] bg-paper border border-rule shadow-[0_1px_0_0_var(--ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-baseline justify-between gap-6 px-6 md:px-10 pt-6 md:pt-8 pb-4 border-b border-rule">
          <div className="flex flex-col gap-1">
            <span className="kicker text-ink-muted">{editing ? 'edit' : 'new gear'}</span>
            <h2 id="gear-modal-title" className="font-display text-[1.75rem] leading-tight">
              {editing ? 'Edit gear' : 'Add gear'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="close"
            className="text-ink-muted hover:text-ink"
          >
            <X size={20} />
          </button>
        </header>

        <form
          onSubmit={handleSave}
          className="px-6 md:px-10 py-6 md:py-8 space-y-8"
        >
          {/* Type selector */}
          <fieldset className="space-y-3">
            <legend className="caps text-ink-muted">type</legend>
            <ul className="grid grid-cols-4 gap-2">
              {TYPE_CARDS.map(({ type, icon: Icon, label }) => {
                const selected = form.type === type;
                return (
                  <li key={type}>
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, type }))}
                      className={`w-full flex flex-col items-center gap-1.5 py-3 border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                        selected
                          ? 'border-accent bg-paper-2'
                          : 'border-rule hover:border-ink-muted'
                      }`}
                      aria-pressed={selected}
                    >
                      <Icon size={18} className={selected ? 'text-ink' : 'text-ink-muted'} />
                      <span className={`caps ${selected ? 'text-ink' : 'text-ink-muted'}`}>
                        {label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          {/* Common: name, brand, cost, purchase date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="name">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Hoka Mach 5"
                required
                className={baseInput}
              />
            </Field>
            <Field label="brand">
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                className={baseInput}
              />
            </Field>
            <Field label="cost · $">
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.cost}
                onChange={(e) => setForm((p) => ({ ...p, cost: e.target.value }))}
                className={baseInput}
              />
            </Field>
            <Field label="purchase date">
              <input
                type="date"
                value={form.purchaseDate}
                onChange={(e) => setForm((p) => ({ ...p, purchaseDate: e.target.value }))}
                className={baseInput}
              />
            </Field>
          </div>

          {/* Shoes-specific */}
          {showShoes && (
            <fieldset className="border border-rule p-4 space-y-4">
              <legend className="caps text-ink-muted px-2">shoe tracking</legend>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="replace at · mi">
                  <input
                    type="number"
                    min="0"
                    value={form.replaceAtMiles}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, replaceAtMiles: e.target.value }))
                    }
                    placeholder="350"
                    className={baseInput}
                  />
                </Field>
                <Field label="starting miles">
                  <input
                    type="number"
                    min="0"
                    value={form.startingMiles}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, startingMiles: e.target.value }))
                    }
                    placeholder="0"
                    className={baseInput}
                  />
                </Field>
              </div>
            </fieldset>
          )}

          {/* Bike-specific */}
          {showBike && (
            <fieldset className="border border-rule p-4 space-y-4">
              <legend className="caps text-ink-muted px-2">bike maintenance</legend>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="service interval · mi">
                  <input
                    type="number"
                    min="0"
                    value={form.serviceIntervalMiles}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, serviceIntervalMiles: e.target.value }))
                    }
                    placeholder="500"
                    className={baseInput}
                  />
                </Field>
                <Field label="last serviced">
                  <input
                    type="date"
                    value={form.lastServicedAt}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, lastServicedAt: e.target.value }))
                    }
                    className={baseInput}
                  />
                </Field>
                <Field label="starting odometer · mi">
                  <input
                    type="number"
                    min="0"
                    value={form.startingMiles}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, startingMiles: e.target.value }))
                    }
                    placeholder="0"
                    className={baseInput}
                  />
                </Field>
              </div>
            </fieldset>
          )}

          {/* Wetsuit-specific */}
          {showWetsuit && (
            <fieldset className="border border-rule p-4 space-y-4">
              <legend className="caps text-ink-muted px-2">wetsuit tracking</legend>
              <Field label="prior uses">
                <input
                  type="number"
                  min="0"
                  value={form.uses}
                  onChange={(e) => setForm((p) => ({ ...p, uses: e.target.value }))}
                  placeholder="0"
                  className={baseInput}
                />
              </Field>
            </fieldset>
          )}

          {/* Notes */}
          <Field label="notes">
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              className={`${baseInput} resize-y font-sans`}
              placeholder="size, fit notes, where to buy again"
            />
          </Field>

          {/* Retired toggle (edit mode only) */}
          {editing && (
            <label className="flex items-center gap-3 text-body cursor-pointer">
              <input
                type="checkbox"
                checked={form.retired}
                onChange={(e) => setForm((p) => ({ ...p, retired: e.target.checked }))}
                className="accent-accent w-4 h-4"
              />
              <span>retired</span>
            </label>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t border-rule">
            {editing ? (
              <button
                type="button"
                onClick={handleDelete}
                className="caps text-ink-faint hover:text-accent"
              >
                delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-rule caps text-ink-muted hover:text-ink"
              >
                cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-ink text-paper caps hover:bg-accent"
              >
                {editing ? 'save changes' : 'add gear'}
              </button>
            </div>
          </div>
        </form>

        <ConfirmDialog
          open={confirmDelete}
          title="Delete this gear item?"
          body="This cannot be undone."
          confirmLabel="Delete gear"
          onConfirm={performDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="caps text-ink-faint">{label}</span>
      {children}
    </label>
  );
}

function blankForm(): FormState {
  return {
    type: 'shoes',
    name: '',
    brand: '',
    cost: '',
    purchaseDate: new Date().toISOString().slice(0, 10),
    startingMiles: '',
    replaceAtMiles: '',
    serviceIntervalMiles: '',
    lastServicedAt: '',
    uses: '',
    notes: '',
    retired: false,
  };
}

function itemToForm(item: GearItem): FormState {
  return {
    type: item.type,
    name: item.name,
    brand: item.brand ?? '',
    cost: item.cost != null ? String(item.cost) : '',
    purchaseDate: item.purchaseDate ?? '',
    startingMiles: item.startingMiles != null ? String(item.startingMiles) : '',
    replaceAtMiles: item.replaceAtMiles != null ? String(item.replaceAtMiles) : '',
    serviceIntervalMiles:
      item.serviceIntervalMiles != null ? String(item.serviceIntervalMiles) : '',
    lastServicedAt: item.lastServicedAt ?? '',
    uses: item.uses != null ? String(item.uses) : '',
    notes: item.notes ?? '',
    retired: item.retired ?? false,
  };
}

function formToItem(f: FormState, id?: string): GearItem {
  const item: GearItem = {
    id: id ?? crypto.randomUUID(),
    name: f.name.trim(),
    type: f.type,
  };
  if (f.brand.trim()) item.brand = f.brand.trim();
  if (f.cost) item.cost = parseFloat(f.cost);
  if (f.purchaseDate) item.purchaseDate = f.purchaseDate;
  if (f.notes.trim()) item.notes = f.notes.trim();
  if (f.retired) item.retired = true;
  if (f.type === 'shoes') {
    item.trackMiles = true;
    if (f.replaceAtMiles) item.replaceAtMiles = parseInt(f.replaceAtMiles, 10);
    if (f.startingMiles) item.startingMiles = parseFloat(f.startingMiles);
  }
  if (f.type === 'bike') {
    item.trackMiles = true;
    if (f.serviceIntervalMiles) item.serviceIntervalMiles = parseInt(f.serviceIntervalMiles, 10);
    if (f.lastServicedAt) item.lastServicedAt = f.lastServicedAt;
    if (f.startingMiles) item.startingMiles = parseFloat(f.startingMiles);
  }
  if (f.type === 'wetsuit') {
    if (f.uses) item.uses = parseInt(f.uses, 10);
  }
  return item;
}

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { RaceNutritionLog, Session } from '@/lib/db';
import { db } from '@/lib/db';
import {
  GUT_FEEL_COLORS,
  GUT_FEEL_LABELS,
  isLongRide,
  rideHours,
  rideMiles,
} from '@/lib/nutrition';
import { fmtDate } from '@/lib/fmt';
import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { useFocusTrap } from '@/lib/useFocusTrap';

interface Props {
  sessions: Session[];
  defaultSessionId?: string;
  editing?: RaceNutritionLog;
  onClose: () => void;
}

interface FormState {
  rideSessionId: string;
  carbsPerHour: string;
  caloriesPerHour: string;
  fluidPerHour: string;
  electrolytes: string;
  itemsConsumed: string;
  gutFeel: 1 | 2 | 3 | 4 | 5;
  notes: string;
}

const baseInput =
  'w-full bg-paper-2 border border-rule px-2 py-1.5 text-body data focus:border-accent focus:outline-none';

export function BikeNutritionLogModal({ sessions, defaultSessionId, editing, onClose }: Props) {
  const eligibleRides = useMemo(
    () => sessions.filter(isLongRide).sort((a, b) => (a.date < b.date ? 1 : -1)),
    [sessions],
  );

  const [form, setForm] = useState<FormState>(() =>
    editing ? logToForm(editing) : blankForm(defaultSessionId ?? eligibleRides[0]?.id ?? ''),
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
    if (!form.rideSessionId) return;
    const log = formToLog(form, editing?.id);
    await db.nutrition.put(log);
    onClose();
  };

  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (!editing) return;
    setConfirmDelete(true);
  };

  const performDelete = async () => {
    if (!editing) return;
    await db.nutrition.delete(editing.id);
    setConfirmDelete(false);
    onClose();
  };

  const trapRef = useFocusTrap<HTMLDivElement>(true);

  return (
    <div
      className="fixed inset-0 z-50 bg-paper/85 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="nutrition-modal-title"
    >
      <div
        ref={trapRef}
        className="my-8 md:my-12 mx-4 md:mx-auto md:max-w-[640px] bg-paper border border-rule shadow-[0_1px_0_0_var(--ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-baseline justify-between gap-6 px-6 md:px-10 pt-6 md:pt-8 pb-4 border-b border-rule">
          <div className="flex flex-col gap-1">
            <span className="kicker text-ink-muted">{editing ? 'edit' : 'new entry'}</span>
            <h2 id="nutrition-modal-title" className="font-display text-[1.75rem] leading-tight">
              Bike nutrition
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

        <form onSubmit={handleSave} className="px-6 md:px-10 py-6 md:py-8 space-y-8">
          {/* Ride selector */}
          <Field label="ride">
            <select
              value={form.rideSessionId}
              onChange={(e) =>
                setForm((p) => ({ ...p, rideSessionId: e.target.value }))
              }
              className={baseInput}
              required
              disabled={!!editing}
            >
              <option value="">— select a long ride —</option>
              {eligibleRides.map((s) => (
                <option key={s.id} value={s.id}>
                  {fmtDate(s.date)} · {rideMiles(s).toFixed(1)} mi · {rideHours(s).toFixed(1)} h
                </option>
              ))}
            </select>
          </Field>

          {/* Per-hour fueling */}
          <fieldset className="space-y-3">
            <legend className="caps text-ink-muted">per hour</legend>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="carbs · g/h">
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={form.carbsPerHour}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, carbsPerHour: e.target.value }))
                  }
                  placeholder="75"
                  className={baseInput}
                  required
                />
              </Field>
              <Field label="cal · /h">
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={form.caloriesPerHour}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, caloriesPerHour: e.target.value }))
                  }
                  placeholder="300"
                  className={baseInput}
                />
              </Field>
              <Field label="fluid · mL/h">
                <input
                  type="number"
                  step="10"
                  min="0"
                  value={form.fluidPerHour}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, fluidPerHour: e.target.value }))
                  }
                  placeholder="700"
                  className={baseInput}
                />
              </Field>
            </div>
          </fieldset>

          {/* Electrolytes */}
          <Field label="electrolytes">
            <input
              type="text"
              value={form.electrolytes}
              onChange={(e) =>
                setForm((p) => ({ ...p, electrolytes: e.target.value }))
              }
              placeholder="e.g. LMNT, Skratch, Maurten Mix 320"
              className={baseInput}
            />
          </Field>

          {/* Items consumed */}
          <Field label="items consumed">
            <textarea
              rows={3}
              value={form.itemsConsumed}
              onChange={(e) =>
                setForm((p) => ({ ...p, itemsConsumed: e.target.value }))
              }
              placeholder="2 Maurten 160s, 1 banana, 4 Cliff Bloks, 2 bottles mix"
              className={`${baseInput} resize-y font-sans`}
              required
            />
          </Field>

          {/* Gut feel */}
          <fieldset className="space-y-3">
            <legend className="caps text-ink-muted">gut feel</legend>
            <div className="grid grid-cols-5 gap-2">
              {([1, 2, 3, 4, 5] as const).map((n) => {
                const selected = form.gutFeel === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, gutFeel: n }))}
                    className={`flex flex-col items-center gap-1.5 py-3 border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                      selected
                        ? 'border-ink bg-paper-2'
                        : 'border-rule hover:border-ink-muted'
                    }`}
                    aria-pressed={selected}
                  >
                    <span
                      className="inline-block w-3 h-3 rounded-full"
                      style={{ background: GUT_FEEL_COLORS[n] }}
                      aria-hidden
                    />
                    <span className="data text-[0.9375rem] text-ink">{n}</span>
                    <span className="caps text-ink-faint">{GUT_FEEL_LABELS[n]}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Notes */}
          <Field label="notes">
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="what worked, what didn't, what to try next"
              className={`${baseInput} resize-y font-sans`}
            />
          </Field>

          {/* Actions */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t border-rule">
            {editing ? (
              <button
                type="button"
                onClick={handleDelete}
                className="caps text-ink-faint hover:text-danger"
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
                {editing ? 'save changes' : 'log nutrition'}
              </button>
            </div>
          </div>
        </form>

        <ConfirmDialog
          open={confirmDelete}
          title="Delete this nutrition log?"
          body="This cannot be undone."
          confirmLabel="Delete log"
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

function blankForm(rideSessionId: string): FormState {
  return {
    rideSessionId,
    carbsPerHour: '',
    caloriesPerHour: '',
    fluidPerHour: '',
    electrolytes: '',
    itemsConsumed: '',
    gutFeel: 3,
    notes: '',
  };
}

function logToForm(l: RaceNutritionLog): FormState {
  return {
    rideSessionId: l.rideSessionId,
    carbsPerHour: String(l.carbsPerHour),
    caloriesPerHour: String(l.caloriesPerHour),
    fluidPerHour: String(l.fluidPerHour),
    electrolytes: l.electrolytes ?? '',
    itemsConsumed: l.itemsConsumed,
    gutFeel: l.gutFeel,
    notes: l.notes ?? '',
  };
}

function formToLog(f: FormState, id?: string): RaceNutritionLog {
  const log: RaceNutritionLog = {
    id: id ?? crypto.randomUUID(),
    rideSessionId: f.rideSessionId,
    carbsPerHour: parseInt(f.carbsPerHour, 10) || 0,
    caloriesPerHour: parseInt(f.caloriesPerHour, 10) || 0,
    fluidPerHour: parseInt(f.fluidPerHour, 10) || 0,
    itemsConsumed: f.itemsConsumed.trim(),
    gutFeel: f.gutFeel,
  };
  if (f.electrolytes.trim()) log.electrolytes = f.electrolytes.trim();
  if (f.notes.trim()) log.notes = f.notes.trim();
  return log;
}

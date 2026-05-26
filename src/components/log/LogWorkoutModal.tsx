import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  Bike,
  Dumbbell,
  Footprints,
  Layers,
  Waves,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { Discipline, Session } from '@/lib/db';
import { db } from '@/lib/db';
import type { ParsedWorkout } from '@/lib/appleWatchParser';
import { AppleWatchPaste } from './AppleWatchPaste';
import { useGear } from '@/lib/hooks';
import { relevantGearForDiscipline } from '@/lib/gear';
import { ConfirmDialog } from '@/components/layout/ConfirmDialog';
import { useFocusTrap } from '@/lib/useFocusTrap';

interface Props {
  onClose: () => void;
  editing?: Session;
  defaultType?: Discipline;
}

interface FormState {
  type: Discipline;
  date: string;
  distance: string;
  durationH: string;
  durationM: string;
  durationS: string;
  avgHr: string;
  maxHr: string;
  calories: string;
  elevation: string;
  perceivedEffort: number | null;
  isOpenWater: boolean;
  brickBikeDist: string;
  brickBikeDur: string;
  brickRunDist: string;
  brickRunDur: string;
  gearUsed: string[];
  notes: string;
}

const TYPE_CARDS: Array<{ type: Discipline; icon: LucideIcon; label: string; tint: string }> = [
  { type: 'swim',     icon: Waves,      label: 'swim',     tint: 'text-swim' },
  { type: 'bike',     icon: Bike,       label: 'bike',     tint: 'text-bike' },
  { type: 'run',      icon: Footprints, label: 'run',      tint: 'text-run' },
  { type: 'brick',    icon: Layers,     label: 'brick',    tint: 'text-brick' },
  { type: 'strength', icon: Dumbbell,   label: 'strength', tint: 'text-strength' },
];

const baseInput =
  'w-full bg-paper-2 border border-rule px-2 py-1.5 text-body data focus:border-accent focus:outline-none';

export function LogWorkoutModal({ onClose, editing, defaultType }: Props) {
  const [form, setForm] = useState<FormState>(() =>
    editing ? sessionToForm(editing) : blankForm(defaultType),
  );
  const allGear = useGear();
  const relevantGear = useMemo(() => {
    const types = relevantGearForDiscipline(form.type);
    return allGear.filter((g) => !g.retired && types.includes(g.type));
  }, [allGear, form.type]);
  const trapRef = useFocusTrap<HTMLDivElement>(true);

  const toggleGear = (id: string) => {
    setForm((p) => {
      const has = p.gearUsed.includes(id);
      return { ...p, gearUsed: has ? p.gearUsed.filter((g) => g !== id) : [...p.gearUsed, id] };
    });
  };

  // Esc closes + body scroll lock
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

  const handlePasteParsed = (parsed: ParsedWorkout) => {
    setForm((prev) => ({
      ...prev,
      ...(parsed.type ? { type: parsed.type } : {}),
      ...(parsed.duration !== undefined ? splitDuration(parsed.duration) : {}),
      ...(parsed.distance !== undefined
        ? { distance: formatDistance(parsed.distance, parsed.type ?? prev.type) }
        : {}),
      ...(parsed.avgHr !== undefined ? { avgHr: String(parsed.avgHr) } : {}),
      ...(parsed.maxHr !== undefined ? { maxHr: String(parsed.maxHr) } : {}),
      ...(parsed.calories !== undefined ? { calories: String(parsed.calories) } : {}),
      ...(parsed.elevation !== undefined ? { elevation: String(parsed.elevation) } : {}),
      ...(parsed.isOpenWater ? { isOpenWater: true } : {}),
    }));
  };

  const handleSave = async (e?: FormEvent) => {
    e?.preventDefault();
    const session = formToSession(form, editing?.id);
    await db.sessions.put(session);
    onClose();
  };

  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (!editing) return;
    setConfirmDelete(true);
  };

  const performDelete = async () => {
    if (!editing) return;
    await db.sessions.delete(editing.id);
    setConfirmDelete(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-paper/85 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-modal-title"
    >
      <div
        ref={trapRef}
        className="my-8 md:my-12 mx-4 md:mx-auto md:max-w-[640px] bg-paper border border-rule shadow-[0_1px_0_0_var(--ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-baseline justify-between gap-6 px-6 md:px-10 pt-6 md:pt-8 pb-4 border-b border-rule">
          <div className="flex flex-col gap-1">
            <span className="kicker text-ink-muted">{editing ? 'edit' : 'new entry'}</span>
            <h2 id="log-modal-title" className="font-display text-[1.75rem] leading-tight">
              {editing ? 'Edit session' : 'Log a session'}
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

        <div className="px-6 md:px-10 py-6 md:py-8 space-y-8">
          <AppleWatchPaste onParsed={handlePasteParsed} />

          <form onSubmit={handleSave} className="space-y-8">
            {/* Type cards */}
            <fieldset className="space-y-3">
              <legend className="caps text-ink-muted">type</legend>
              <ul className="grid grid-cols-5 gap-2">
                {TYPE_CARDS.map(({ type, icon: Icon, label, tint }) => {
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
                        <Icon size={20} className={selected ? tint : 'text-ink-muted'} />
                        <span className={`caps ${selected ? 'text-ink' : 'text-ink-muted'}`}>
                          {label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </fieldset>

            {/* Date + Distance + Duration */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="date">
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                  required
                  className={baseInput}
                />
              </Field>
              <Field label={`distance · ${form.type === 'swim' ? 'm' : 'mi'}`}>
                <input
                  type="number"
                  step={form.type === 'swim' ? '1' : '0.1'}
                  min="0"
                  value={form.distance}
                  onChange={(e) => setForm((p) => ({ ...p, distance: e.target.value }))}
                  placeholder={form.type === 'swim' ? '1500' : '6.2'}
                  required
                  className={baseInput}
                />
              </Field>
              <Field label="duration · h / m / s">
                <div className="grid grid-cols-3 gap-1">
                  <DurationInput
                    value={form.durationH}
                    onChange={(v) => setForm((p) => ({ ...p, durationH: v }))}
                    placeholder="0"
                  />
                  <DurationInput
                    value={form.durationM}
                    onChange={(v) => setForm((p) => ({ ...p, durationM: v }))}
                    placeholder="00"
                    max={59}
                  />
                  <DurationInput
                    value={form.durationS}
                    onChange={(v) => setForm((p) => ({ ...p, durationS: v }))}
                    placeholder="00"
                    max={59}
                  />
                </div>
              </Field>
            </div>

            {/* Swim — open water */}
            {form.type === 'swim' && (
              <label className="flex items-center gap-3 text-body cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isOpenWater}
                  onChange={(e) => setForm((p) => ({ ...p, isOpenWater: e.target.checked }))}
                  className="accent-accent w-4 h-4"
                />
                <span>open water swim</span>
              </label>
            )}

            {/* Brick — split legs */}
            {form.type === 'brick' && (
              <fieldset className="border border-rule p-4 space-y-4">
                <legend className="caps text-ink-muted px-2">brick legs</legend>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="bike · mi">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={form.brickBikeDist}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, brickBikeDist: e.target.value }))
                      }
                      className={baseInput}
                    />
                  </Field>
                  <Field label="bike duration · H:MM:SS">
                    <input
                      type="text"
                      value={form.brickBikeDur}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, brickBikeDur: e.target.value }))
                      }
                      placeholder="1:15:00"
                      className={baseInput}
                    />
                  </Field>
                  <Field label="run · mi">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={form.brickRunDist}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, brickRunDist: e.target.value }))
                      }
                      className={baseInput}
                    />
                  </Field>
                  <Field label="run duration · H:MM:SS">
                    <input
                      type="text"
                      value={form.brickRunDur}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, brickRunDur: e.target.value }))
                      }
                      placeholder="0:25:00"
                      className={baseInput}
                    />
                  </Field>
                </div>
              </fieldset>
            )}

            {/* Watch metrics */}
            <fieldset className="space-y-3">
              <legend className="caps text-ink-muted">watch metrics — optional</legend>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <Field label="avg HR">
                  <input
                    type="number"
                    min="0"
                    value={form.avgHr}
                    onChange={(e) => setForm((p) => ({ ...p, avgHr: e.target.value }))}
                    className={baseInput}
                  />
                </Field>
                <Field label="max HR">
                  <input
                    type="number"
                    min="0"
                    value={form.maxHr}
                    onChange={(e) => setForm((p) => ({ ...p, maxHr: e.target.value }))}
                    className={baseInput}
                  />
                </Field>
                <Field label="cal">
                  <input
                    type="number"
                    min="0"
                    value={form.calories}
                    onChange={(e) => setForm((p) => ({ ...p, calories: e.target.value }))}
                    className={baseInput}
                  />
                </Field>
                <Field label="elev · ft">
                  <input
                    type="number"
                    min="0"
                    value={form.elevation}
                    onChange={(e) => setForm((p) => ({ ...p, elevation: e.target.value }))}
                    className={baseInput}
                  />
                </Field>
                <Field label="RPE 1-10">
                  <select
                    value={form.perceivedEffort ?? ''}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        perceivedEffort: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    className={baseInput}
                  >
                    <option value="">—</option>
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </fieldset>

            {/* Gear used (only if any relevant gear exists) */}
            {relevantGear.length > 0 && (
              <fieldset className="space-y-3">
                <legend className="caps text-ink-muted">gear used — optional</legend>
                <ul className="flex flex-wrap gap-2">
                  {relevantGear.map((g) => {
                    const selected = form.gearUsed.includes(g.id);
                    return (
                      <li key={g.id}>
                        <button
                          type="button"
                          onClick={() => toggleGear(g.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 border text-[0.8125rem] transition-colors ${
                            selected
                              ? 'border-accent bg-paper-2 text-ink'
                              : 'border-rule text-ink-muted hover:border-ink-muted'
                          }`}
                          aria-pressed={selected}
                        >
                          <span className="caps text-ink-faint">{g.type}</span>
                          <span>{g.name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            )}

            {/* Notes */}
            <Field label="notes">
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="how it felt, what worked, what to remember"
                className={`${baseInput} resize-y font-sans`}
              />
            </Field>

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
                  {editing ? 'save changes' : 'log session'}
                </button>
              </div>
            </div>
          </form>
        </div>

        <ConfirmDialog
          open={confirmDelete}
          title="Delete this session?"
          body="This cannot be undone."
          confirmLabel="Delete session"
          onConfirm={performDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      </div>
    </div>
  );
}

/* ---------- small form parts ---------- */

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="caps text-ink-faint">{label}</span>
      {children}
    </label>
  );
}

function DurationInput({
  value,
  onChange,
  placeholder,
  max,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  max?: number;
}) {
  return (
    <input
      type="number"
      min="0"
      max={max}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${baseInput} text-center`}
    />
  );
}

/* ---------- helpers ---------- */

function blankForm(type: Discipline = 'run'): FormState {
  return {
    type,
    date: new Date().toISOString().slice(0, 10),
    distance: '',
    durationH: '',
    durationM: '',
    durationS: '',
    avgHr: '',
    maxHr: '',
    calories: '',
    elevation: '',
    perceivedEffort: null,
    isOpenWater: false,
    brickBikeDist: '',
    brickBikeDur: '',
    brickRunDist: '',
    brickRunDur: '',
    gearUsed: [],
    notes: '',
  };
}

function sessionToForm(s: Session): FormState {
  const h = Math.floor(s.duration / 3600);
  const m = Math.floor((s.duration % 3600) / 60);
  const sec = s.duration % 60;
  return {
    type: s.type,
    date: s.date,
    distance: String(s.distance),
    durationH: h ? String(h) : '',
    durationM: String(m),
    durationS: String(sec),
    avgHr: s.avgHr != null ? String(s.avgHr) : '',
    maxHr: s.maxHr != null ? String(s.maxHr) : '',
    calories: s.calories != null ? String(s.calories) : '',
    elevation: s.elevation != null ? String(s.elevation) : '',
    perceivedEffort: s.perceivedEffort ?? null,
    isOpenWater: s.isOpenWater ?? false,
    brickBikeDist: s.brickDetails ? String(s.brickDetails.bikeDistance) : '',
    brickBikeDur: s.brickDetails ? secondsToHMS(s.brickDetails.bikeDuration) : '',
    brickRunDist: s.brickDetails ? String(s.brickDetails.runDistance) : '',
    brickRunDur: s.brickDetails ? secondsToHMS(s.brickDetails.runDuration) : '',
    gearUsed: s.gearUsed ?? [],
    notes: s.notes ?? '',
  };
}

function formToSession(f: FormState, id?: string): Session {
  const duration =
    parseInt(f.durationH || '0', 10) * 3600 +
    parseInt(f.durationM || '0', 10) * 60 +
    parseInt(f.durationS || '0', 10);

  const session: Session = {
    id: id ?? crypto.randomUUID(),
    date: f.date,
    type: f.type,
    distance: parseFloat(f.distance || '0'),
    duration,
    createdAt: Date.now(),
  };

  if (f.avgHr) session.avgHr = parseInt(f.avgHr, 10);
  if (f.maxHr) session.maxHr = parseInt(f.maxHr, 10);
  if (f.calories) session.calories = parseInt(f.calories, 10);
  if (f.elevation) session.elevation = parseInt(f.elevation, 10);
  if (f.perceivedEffort) session.perceivedEffort = f.perceivedEffort;
  if (f.isOpenWater && f.type === 'swim') session.isOpenWater = true;
  if (f.gearUsed.length > 0) session.gearUsed = f.gearUsed;
  if (f.notes.trim()) session.notes = f.notes.trim();
  if (f.type === 'brick' && (f.brickBikeDist || f.brickRunDist)) {
    session.brickDetails = {
      bikeDistance: parseFloat(f.brickBikeDist || '0'),
      bikeDuration: parseHMSDuration(f.brickBikeDur),
      runDistance: parseFloat(f.brickRunDist || '0'),
      runDuration: parseHMSDuration(f.brickRunDur),
    };
  }
  return session;
}

function splitDuration(seconds: number): Partial<FormState> {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  return {
    durationH: h ? String(h) : '',
    durationM: String(m),
    durationS: String(s),
  };
}

function formatDistance(value: number, type: Discipline): string {
  return type === 'swim' ? String(Math.round(value)) : value.toFixed(1);
}

function parseHMSDuration(s: string): number {
  if (!s.trim()) return 0;
  const parts = s.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function secondsToHMS(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

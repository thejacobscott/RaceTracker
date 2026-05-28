import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Check, X } from 'lucide-react';
import type { Settings } from '@/lib/db';
import { saveSettings } from '@/lib/db';
import { daysUntilRace, weeksUntilRace } from '@/lib/phase';
import {
  fmtDateLong,
  paceSwimPer100,
  paceBikeMph,
  paceRunPerMile,
  parseTargetMinutes,
} from '@/lib/fmt';

interface Props {
  settings: Settings | null;
}

export function CountdownHero({ settings }: Props) {
  const [editing, setEditing] = useState(false);

  if (!settings) {
    return (
      <section className="space-y-6">
        <span className="kicker">no race configured</span>
        <h1 className="font-display font-light text-hero-xs leading-[0.95] tracking-tight text-ink-muted">
          set your race
        </h1>
        <p className="text-body max-w-reading text-ink-muted">
          Pick an event in{' '}
          <Link to="/races" className="underline decoration-accent underline-offset-4 hover:text-ink">
            Race Finder
          </Link>{' '}
          or enter the date in{' '}
          <Link to="/settings" className="underline decoration-accent underline-offset-4 hover:text-ink">
            Settings
          </Link>
          . Until then this board has nothing to count toward.
        </p>
      </section>
    );
  }

  const days = daysUntilRace(settings.raceDate);
  const weeks = weeksUntilRace(settings.raceDate);
  const passed = days < 0;

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-1">
        <span className="kicker text-ink-muted">{settings.raceName || 'race day'}</span>
        <span className="caps text-ink-faint">{fmtDateLong(settings.raceDate)}</span>
      </div>

      <div className="flex items-baseline gap-6 flex-wrap">
        <span className="data font-light text-hero-lg leading-[0.95] tracking-tight text-ink">
          {passed ? '0' : days}
        </span>
        <span className="font-display italic text-ink-muted text-h3-lg">
          {passed ? 'race day passed' : `days out · ${Math.abs(weeks)} weeks`}
        </span>
      </div>

      <hr className="hairline mt-8" />

      <div className="flex items-baseline justify-between gap-4 pt-2">
        <span className="caps text-ink-faint">target splits</span>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="caps text-ink-faint hover:text-accent inline-flex items-center gap-1.5"
            aria-label="edit targets"
          >
            <Pencil size={12} />
            edit
          </button>
        )}
      </div>

      {editing ? (
        <EditTargets
          settings={settings}
          onCancel={() => setEditing(false)}
          onSave={async (patch) => {
            await saveSettings(patch);
            setEditing(false);
          }}
        />
      ) : (
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-10">
          <Split label="target finish" value={settings.targetFinish} />
          <Split
            label="swim"
            value={settings.swimTarget}
            pace={paceSwimPer100(settings.swimTarget)}
            accent="swim"
          />
          <Split
            label="bike"
            value={settings.bikeTarget}
            pace={paceBikeMph(settings.bikeTarget)}
            accent="bike"
          />
          <Split
            label="run"
            value={settings.runTarget}
            pace={paceRunPerMile(settings.runTarget)}
            accent="run"
          />
        </dl>
      )}
    </section>
  );
}

function Split({
  label,
  value,
  pace,
  accent,
}: {
  label: string;
  value: string;
  pace?: string;
  accent?: 'swim' | 'bike' | 'run';
}) {
  const accentClass =
    accent === 'swim' ? 'text-swim' : accent === 'bike' ? 'text-bike' : accent === 'run' ? 'text-run' : 'text-ink';
  return (
    <div className="flex flex-col gap-1">
      <dt className="caps text-ink-faint">{label}</dt>
      <dd className={`data text-h3-lg font-medium ${accentClass}`}>{value || '—'}</dd>
      {pace && <span className="data text-caption text-ink-faint">{pace}</span>}
    </div>
  );
}

/** A target-time string is invalid only if it's non-empty and fails to parse. */
const isInvalid = (v: string) => v.trim() !== '' && parseTargetMinutes(v) === 0;

type TargetKey = 'finish' | 'swim' | 'bike' | 'run';

function EditTargets({
  settings,
  onCancel,
  onSave,
}: {
  settings: Settings;
  onCancel: () => void;
  onSave: (patch: Partial<Settings>) => Promise<void>;
}) {
  const [finish, setFinish] = useState(settings.targetFinish);
  const [swim, setSwim] = useState(settings.swimTarget);
  const [bike, setBike] = useState(settings.bikeTarget);
  const [run, setRun] = useState(settings.runTarget);
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState<Record<TargetKey, boolean>>({
    finish: false,
    swim: false,
    bike: false,
    run: false,
  });

  const errors: Record<TargetKey, boolean> = {
    finish: isInvalid(finish),
    swim: isInvalid(swim),
    bike: isInvalid(bike),
    run: isInvalid(run),
  };
  const anyError = Object.values(errors).some(Boolean);
  const anyTouchedError = (Object.keys(errors) as TargetKey[]).some(
    (k) => touched[k] && errors[k],
  );

  const markTouched = (key: TargetKey) =>
    setTouched((p) => ({ ...p, [key]: true }));

  const handleSave = async () => {
    // Reveal all errors at once if the user submits without blurring.
    setTouched({ finish: true, swim: true, bike: true, run: true });
    if (anyError) return;
    setSaving(true);
    await onSave({
      targetFinish: finish,
      swimTarget: swim,
      bikeTarget: bike,
      runTarget: run,
    });
    setSaving(false);
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-10">
        <TargetInput
          label="target finish"
          value={finish}
          onChange={setFinish}
          onBlur={() => markTouched('finish')}
          error={touched.finish && errors.finish}
          previousValue={settings.targetFinish}
        />
        <TargetInput
          label="swim"
          value={swim}
          onChange={setSwim}
          onBlur={() => markTouched('swim')}
          error={touched.swim && errors.swim}
          previousValue={settings.swimTarget}
          accent="swim"
        />
        <TargetInput
          label="bike"
          value={bike}
          onChange={setBike}
          onBlur={() => markTouched('bike')}
          error={touched.bike && errors.bike}
          previousValue={settings.bikeTarget}
          accent="bike"
        />
        <TargetInput
          label="run"
          value={run}
          onChange={setRun}
          onBlur={() => markTouched('run')}
          error={touched.run && errors.run}
          previousValue={settings.runTarget}
          accent="run"
        />
      </div>

      {anyTouchedError ? (
        <p className="caps text-danger" role="alert">
          enter H:MM time (e.g. 5:30) — won't save until fixed
        </p>
      ) : (
        <p className="caps text-ink-faint">format: H:MM</p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving || anyError}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink text-paper caps hover:bg-accent whitespace-nowrap disabled:opacity-50"
        >
          <Check size={14} />
          save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-rule caps text-ink-muted hover:text-ink"
        >
          <X size={14} />
          cancel
        </button>
      </div>
    </form>
  );
}

function TargetInput({
  label,
  value,
  onChange,
  onBlur,
  accent,
  error,
  previousValue,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  accent?: 'swim' | 'bike' | 'run';
  error?: boolean;
  previousValue?: string;
}) {
  const accentClass =
    accent === 'swim' ? 'text-swim' : accent === 'bike' ? 'text-bike' : accent === 'run' ? 'text-run' : 'text-ink';
  const valueClass = error ? 'text-danger' : accentClass;
  const borderClass = error
    ? 'border-danger focus:border-danger'
    : 'border-rule focus:border-accent';
  return (
    <label className="flex flex-col gap-1">
      <span className="caps text-ink-faint">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder="H:MM"
        aria-invalid={error || undefined}
        className={`data text-h3-lg font-medium bg-transparent border-b outline-none w-full ${borderClass} ${valueClass}`}
      />
      {error && previousValue && (
        <span className="caps text-ink-faint">was {previousValue || '—'}</span>
      )}
    </label>
  );
}

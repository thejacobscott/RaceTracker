import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Download, FileUp, RotateCcw, Sparkles } from 'lucide-react';
import type { Settings as SettingsRecord } from '@/lib/db';
import {
  clearAllData,
  downloadJsonExport,
  importAllData,
  saveSettings,
} from '@/lib/db';
import { useSettings } from '@/lib/hooks';
import { RACES_BY_ID } from '@/lib/races';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { PageLoading } from '@/components/layout/PageLoading';
import { ConfirmDialog } from '@/components/layout/ConfirmDialog';

const baseInput =
  'w-full bg-paper-2 border border-rule px-2 py-1.5 text-body data focus:border-accent focus:outline-none';

export default function Settings() {
  const settings = useSettings();

  if (settings === undefined) {
    return <PageLoading />;
  }

  if (settings === null) {
    return <InitialSetup />;
  }

  return (
    <article className="space-y-16">
      <SectionLabel
        numeral="IX"
        title="Settings"
        kicker="race, targets, athlete, data"
      />

      <RaceSection settings={settings} />
      <hr className="hairline" />
      <TargetsSection settings={settings} />
      <hr className="hairline" />
      <AthleteSection settings={settings} />
      <hr className="hairline" />
      <DataSection />
    </article>
  );
}

/* ---------- Initial setup (empty state) ---------- */

function InitialSetup() {
  const [raceName, setRaceName] = useState('Ironman 70.3');
  const [raceDate, setRaceDate] = useState('');
  const [planStart, setPlanStart] = useState(new Date().toISOString().slice(0, 10));
  const [planLength, setPlanLength] = useState<7 | 10>(10);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!raceDate) return;
    setSaving(true);
    await saveSettings({
      raceName,
      raceDate,
      planStartDate: planStart,
      planLength,
      targetFinish: '6:30',
      swimTarget: '0:55',
      bikeTarget: '3:15',
      runTarget: '2:30',
    });
    setSaving(false);
  };

  return (
    <article className="space-y-12">
      <SectionLabel
        title="First-time setup"
        kicker="three minutes to set the board in motion"
      />

      <p className="text-body max-w-reading text-ink-muted">
        Configure your race and plan to bring the dashboard to life. You can pick an event in{' '}
        <Link to="/races" className="underline decoration-accent underline-offset-4 hover:text-ink">
          Race Finder
        </Link>{' '}
        if you'd rather start there.
      </p>

      <form
        className="space-y-6 max-w-reading"
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
      >
        <Field label="race name">
          <input
            type="text"
            value={raceName}
            onChange={(e) => setRaceName(e.target.value)}
            className={baseInput}
            required
          />
        </Field>
        <Field label="race date">
          <input
            type="date"
            value={raceDate}
            onChange={(e) => setRaceDate(e.target.value)}
            className={baseInput}
            required
          />
        </Field>
        <Field label="plan start date">
          <input
            type="date"
            value={planStart}
            onChange={(e) => setPlanStart(e.target.value)}
            className={baseInput}
            required
          />
        </Field>
        <Field label="plan length · months">
          <select
            value={planLength}
            onChange={(e) => setPlanLength(Number(e.target.value) as 7 | 10)}
            className={`${baseInput} select-chevron`}
          >
            <option value={7}>7 months</option>
            <option value={10}>10 months</option>
          </select>
        </Field>

        <button
          type="submit"
          disabled={saving || !raceDate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-ink text-paper caps hover:bg-accent whitespace-nowrap disabled:opacity-50"
        >
          <Sparkles size={14} aria-hidden="true" />
          {saving ? 'saving…' : 'create plan'}
        </button>
      </form>
    </article>
  );
}

/* ---------- Sections ---------- */

function RaceSection({ settings }: { settings: SettingsRecord }) {
  const selectedRace = settings.selectedRaceId ? RACES_BY_ID[settings.selectedRaceId] : undefined;

  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps">race</span>
        <span className="kicker text-ink-muted">name, date, plan window</span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 max-w-reading">
        <TextField field="raceName" label="race name" value={settings.raceName} />
        <DateField field="raceDate" label="race date" value={settings.raceDate} />
        <DateField field="planStartDate" label="plan start" value={settings.planStartDate} />
        <SelectField
          field="planLength"
          label="plan length"
          value={String(settings.planLength)}
          options={[
            { value: '7', label: '7 months' },
            { value: '10', label: '10 months' },
          ]}
          parse={(v) => (Number(v) as 7 | 10)}
        />
      </div>

      {selectedRace ? (
        <p className="text-caption text-ink-muted">
          picked from Race Finder: <span className="data not-italic text-ink">{selectedRace.name}</span>
          {' · '}
          <Link to="/races" className="underline decoration-accent underline-offset-4 hover:text-ink">
            change
          </Link>
        </p>
      ) : (
        <p className="text-caption text-ink-faint italic font-display">
          no race picked from Race Finder yet —{' '}
          <Link to="/races" className="not-italic underline decoration-accent underline-offset-4 hover:text-ink">
            browse the catalog
          </Link>
        </p>
      )}
    </section>
  );
}

function TargetsSection({ settings }: { settings: SettingsRecord }) {
  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps">targets</span>
        <span className="kicker text-ink-muted">finish + leg splits + transitions</span>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-y-4 gap-x-8 max-w-reading">
        <TextField field="targetFinish" label="target finish" value={settings.targetFinish} placeholder="H:MM" />
        <TextField field="swimTarget" label="swim" value={settings.swimTarget} placeholder="H:MM" />
        <TextField field="bikeTarget" label="bike" value={settings.bikeTarget} placeholder="H:MM" />
        <TextField field="runTarget" label="run" value={settings.runTarget} placeholder="H:MM" />
      </div>

      <div className="grid grid-cols-2 gap-x-8 max-w-sm">
        <SecondsField
          field="t1Seconds"
          label="T1 · minutes"
          value={settings.t1Seconds}
          defaultLabel="4 min default"
        />
        <SecondsField
          field="t2Seconds"
          label="T2 · minutes"
          value={settings.t2Seconds}
          defaultLabel="3 min default"
        />
      </div>
    </section>
  );
}

function AthleteSection({ settings }: { settings: SettingsRecord }) {
  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps">athlete</span>
        <span className="kicker text-ink-muted">name + vitals · used for HR reference</span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-y-4 gap-x-8 max-w-reading">
        <TextField field="athleteName" label="name" value={settings.athleteName ?? ''} />
        <NumberField field="weight" label="weight · lb" value={settings.weight} />
        <NumberField field="restingHr" label="resting HR · bpm" value={settings.restingHr} />
      </div>
    </section>
  );
}

function DataSection() {
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pasteValue, setPasteValue] = useState('');
  const [filename, setFilename] = useState<string | null>(null);
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const fileRef = useRef<HTMLInputElement>(null);

  // "saved · filename.json" and import messages fade after a few seconds so
  // they don't sit stale on the page forever.
  useEffect(() => {
    if (!filename) return;
    const id = window.setTimeout(() => setFilename(null), 4000);
    return () => window.clearTimeout(id);
  }, [filename]);
  useEffect(() => {
    if (!importMsg) return;
    const id = window.setTimeout(() => setImportMsg(null), 6000);
    return () => window.clearTimeout(id);
  }, [importMsg]);

  const handleExport = async () => {
    setBusy(true);
    try {
      const name = await downloadJsonExport();
      setFilename(name);
      setImportMsg(null);
    } finally {
      setBusy(false);
    }
  };

  const tryImport = async (raw: string) => {
    setBusy(true);
    setImportMsg(null);
    try {
      const parsed = JSON.parse(raw);
      const result = await importAllData(parsed);
      if (result.ok) {
        const counts = result.counts ?? {};
        const parts = Object.entries(counts)
          .filter(([, n]) => n > 0)
          .map(([k, n]) => `${k}: ${n}`);
        setImportMsg(`imported · ${parts.join(' · ')}`);
        setPasteValue('');
      } else {
        setImportMsg(`error · ${result.error}`);
      }
    } catch (err) {
      setImportMsg(`could not parse JSON · ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleFile = async (file: File) => {
    const text = await file.text();
    await tryImport(text);
  };

  const handleReset = () => setResetStep(1);

  const performReset = async () => {
    setResetStep(0);
    setBusy(true);
    await clearAllData();
    setBusy(false);
  };

  return (
    <section className="space-y-8">
      <header className="flex items-baseline justify-between">
        <span className="caps">data</span>
        <span className="kicker text-ink-muted">export · import · reset</span>
      </header>

      {/* Export */}
      <div className="space-y-3">
        <h3 className="font-display text-lede-lg text-ink">Export</h3>
        <p className="text-body text-ink-muted max-w-reading">
          Download every Dexie table as a single JSON file. Use it as a backup or to move your
          log to a new device.
        </p>
        <button
          type="button"
          onClick={handleExport}
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2 bg-ink text-paper caps hover:bg-accent whitespace-nowrap disabled:opacity-50"
        >
          <Download size={14} />
          export all data
        </button>
        {filename && (
          <p className="caps text-ink-faint">
            saved · <span className="data not-italic text-ink-muted">{filename}</span>
          </p>
        )}
      </div>

      {/* Import */}
      <div className="space-y-3">
        <h3 className="font-display text-lede-lg text-ink">Import</h3>
        <p className="text-body text-ink-muted max-w-reading">
          Replace everything in IndexedDB with the contents of an exported JSON file. This
          overwrites existing sessions, gear, settings, and everything else.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-2 px-4 py-2 border border-rule caps text-ink-muted hover:text-ink hover:border-ink-muted disabled:opacity-50"
          >
            <FileUp size={14} />
            choose a json file
          </button>
          <span className="caps text-ink-faint">or paste below</span>
        </div>

        <textarea
          value={pasteValue}
          onChange={(e) => setPasteValue(e.target.value)}
          rows={4}
          placeholder='paste the contents of a tri-tracker export here, then click "import"'
          className={`${baseInput} resize-y font-mono text-caption`}
        />

        {pasteValue.trim() && (
          <button
            type="button"
            onClick={() => tryImport(pasteValue)}
            disabled={busy}
            className="inline-flex items-center gap-2 px-3 py-1.5 border border-rule caps text-ink-muted hover:text-ink hover:border-ink-muted disabled:opacity-50"
          >
            import pasted json
          </button>
        )}

        {importMsg && (
          <p
            className={`caps ${importMsg.startsWith('error') || importMsg.startsWith('could') ? 'text-danger' : 'text-ok'}`}
            role={importMsg.startsWith('error') || importMsg.startsWith('could') ? 'alert' : 'status'}
          >
            {importMsg}
          </p>
        )}
      </div>

      {/* Reset */}
      <div className="space-y-3 border-t border-rule pt-4">
        <h3 className="font-display text-lede-lg text-ink inline-flex items-center gap-2">
          <AlertTriangle size={16} className="text-danger" aria-hidden="true" />
          Reset all data
        </h3>
        <p className="text-body text-ink-muted max-w-reading">
          Wipe every table — sessions, gear, settings, milestones, badges, PRs, and nutrition.
          The page will return to the first-run setup state. There is no undo.
        </p>
        <button
          type="button"
          onClick={handleReset}
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2 border border-danger caps text-danger hover:bg-danger hover:text-paper disabled:opacity-50"
        >
          <RotateCcw size={14} />
          reset everything
        </button>
      </div>

      <ConfirmDialog
        open={resetStep === 1}
        title="Delete ALL data?"
        body="This wipes sessions, gear, settings, milestones, badges, PRs, and nutrition. There is no undo."
        confirmLabel="Continue"
        onConfirm={() => setResetStep(2)}
        onCancel={() => setResetStep(0)}
      />
      <ConfirmDialog
        open={resetStep === 2}
        title="Really sure? Last chance."
        body="The page will return to the first-run setup state."
        confirmLabel="Delete everything"
        onConfirm={performReset}
        onCancel={() => setResetStep(0)}
      />
    </section>
  );
}

/* ---------- form primitives ---------- */

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="caps text-ink-faint">{label}</span>
      {children}
    </label>
  );
}

function TextField({
  field,
  label,
  value,
  placeholder,
}: {
  field: keyof SettingsRecord;
  label: string;
  value: string;
  placeholder?: string;
}) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <Field label={label}>
      <input
        type="text"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => {
          if (local !== value) saveSettings({ [field]: local } as Partial<SettingsRecord>);
        }}
        placeholder={placeholder}
        className={baseInput}
      />
    </Field>
  );
}

function DateField({
  field,
  label,
  value,
}: {
  field: keyof SettingsRecord;
  label: string;
  value: string;
}) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <Field label={label}>
      <input
        type="date"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => {
          if (local !== value) saveSettings({ [field]: local } as Partial<SettingsRecord>);
        }}
        className={baseInput}
      />
    </Field>
  );
}

function NumberField({
  field,
  label,
  value,
}: {
  field: keyof SettingsRecord;
  label: string;
  value: number | undefined;
}) {
  const [local, setLocal] = useState(value !== undefined ? String(value) : '');
  useEffect(() => setLocal(value !== undefined ? String(value) : ''), [value]);
  return (
    <Field label={label}>
      <input
        type="number"
        min="0"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => {
          const next = local ? Number(local) : undefined;
          if (next !== value) saveSettings({ [field]: next } as Partial<SettingsRecord>);
        }}
        className={baseInput}
      />
    </Field>
  );
}

function SecondsField({
  field,
  label,
  value,
  defaultLabel,
}: {
  field: 't1Seconds' | 't2Seconds';
  label: string;
  value: number | undefined;
  defaultLabel: string;
}) {
  const [local, setLocal] = useState(value !== undefined ? String(value / 60) : '');
  useEffect(() => setLocal(value !== undefined ? String(value / 60) : ''), [value]);

  return (
    <Field label={label}>
      <input
        type="number"
        min="0"
        step="0.5"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => {
          const minutes = local ? Number(local) : undefined;
          const seconds = minutes !== undefined ? Math.round(minutes * 60) : undefined;
          if (seconds !== value) saveSettings({ [field]: seconds });
        }}
        placeholder={defaultLabel}
        className={baseInput}
      />
    </Field>
  );
}

function SelectField<T extends string | number>({
  field,
  label,
  value,
  options,
  parse,
}: {
  field: keyof SettingsRecord;
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  parse: (v: string) => T;
}) {
  return (
    <Field label={label}>
      <select
        value={value}
        onChange={(e) => saveSettings({ [field]: parse(e.target.value) } as Partial<SettingsRecord>)}
        className={`${baseInput} select-chevron`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

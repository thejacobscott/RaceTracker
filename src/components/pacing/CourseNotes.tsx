import { useEffect, useState } from 'react';
import type { Settings } from '@/lib/db';
import { saveSettings } from '@/lib/db';

interface Props {
  settings: Settings;
}

export function CourseNotes({ settings }: Props) {
  const [value, setValue] = useState(settings.courseNotes ?? '');
  const [savedAt, setSavedAt] = useState<number | null>(null);

  // Re-sync local state if the settings record changes externally
  useEffect(() => {
    setValue(settings.courseNotes ?? '');
  }, [settings.courseNotes]);

  const handleBlur = async () => {
    const trimmed = value.trim();
    if (trimmed === (settings.courseNotes ?? '')) return;
    await saveSettings({ courseNotes: trimmed || undefined });
    setSavedAt(Date.now());
  };

  // Clear the "saved · just now" toast after a few seconds so it doesn't
  // stick stale forever.
  useEffect(() => {
    if (savedAt === null) return;
    const id = window.setTimeout(() => setSavedAt(null), 4000);
    return () => window.clearTimeout(id);
  }, [savedAt]);

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">course notes</span>
        <span className="kicker text-ink-muted">
          {savedAt
            ? <>saved <span className="data not-italic text-ink-faint">just now</span></>
            : 'terrain, weather, hazards · saved on blur'}
        </span>
      </header>

      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleBlur}
        rows={4}
        placeholder={`e.g.\nrolling hills, two hard climbs at mi 25 and mi 41 — small ring works\nlikely 60-70°F, sometimes windy on the lakefront stretch\nrun is two laps — pace the first easy, push lap 2`}
        className="w-full bg-paper-2 border border-rule px-3 py-2 text-body font-sans resize-y focus:border-accent focus:outline-none"
      />

      {value.trim() && (
        <p className="text-caption text-ink-faint italic font-display">
          these notes will print with the pacing plan
        </p>
      )}
    </section>
  );
}

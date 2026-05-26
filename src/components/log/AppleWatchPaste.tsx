import { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { parseAppleWatchShare, type ParsedWorkout } from '@/lib/appleWatchParser';

interface Props {
  onParsed: (parsed: ParsedWorkout) => void;
}

/**
 * Collapsible block at the top of the log modal. Paste an Apple Workouts share
 * dump; the parser extracts what it can and pre-fills the form fields.
 */
export function AppleWatchPaste({ onParsed }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [lastDetected, setLastDetected] = useState<string[] | null>(null);

  const runParse = (raw: string) => {
    setText(raw);
    if (!raw.trim()) {
      setLastDetected(null);
      return;
    }
    const parsed = parseAppleWatchShare(raw);
    setLastDetected(parsed.detected);
    onParsed(parsed);
  };

  return (
    <section className="border border-rule">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-paper-2"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 caps text-ink-muted">
          <Sparkles size={14} className="text-accent" aria-hidden="true" />
          paste from Apple Watch
        </span>
        {open ? (
          <ChevronUp size={16} className="text-ink-faint" />
        ) : (
          <ChevronDown size={16} className="text-ink-faint" />
        )}
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2 space-y-3 border-t border-rule">
          <textarea
            value={text}
            onChange={(e) => runParse(e.target.value)}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData('text');
              if (pasted) {
                e.preventDefault();
                runParse(pasted);
              }
            }}
            rows={5}
            placeholder={`Paste the share text from the Apple Workouts app. Example:\n\nOutdoor Run\nWorkout Distance\n6.20 mi\nTotal Time\n00:48:32\nAverage Heart Rate\n158 BPM`}
            className="w-full bg-paper-2 border border-rule px-3 py-2 text-body font-mono text-[0.8125rem] focus:border-accent focus:outline-none resize-y"
          />

          {lastDetected !== null && (
            <p className="caps text-ink-muted">
              {lastDetected.length === 0 ? (
                <span className="text-accent">nothing detected — fill the form manually</span>
              ) : (
                <>
                  detected:{' '}
                  <span className="text-ink data not-italic">
                    {lastDetected.join(', ')}
                  </span>
                </>
              )}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

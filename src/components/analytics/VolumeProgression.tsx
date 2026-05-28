import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Session, Settings } from '@/lib/db';
import { computePhases, currentPhase } from '@/lib/phase';
import { TARGETS } from '@/lib/readiness';
import { startOfWeek, toISODate } from '@/lib/fmt';

interface Props {
  sessions: Session[];
  settings: Settings | null;
}

interface WeekRow {
  label: string;
  weekKey: string;
  swim: number;
  bike: number;
  run: number;
  brick: number;
  strength: number;
}

const TICK = { fill: 'var(--ink-faint)', fontFamily: 'Sora', fontSize: 11 } as const;
const TINTS = {
  swim: 'var(--swim)',
  bike: 'var(--bike)',
  run: 'var(--run)',
  brick: 'var(--brick)',
  strength: 'var(--strength)',
};

function buildWeeks(sessions: Session[], settings: Settings | null): WeekRow[] {
  if (!settings) return [];
  const planStart = startOfWeek(new Date(settings.planStartDate + 'T00:00:00'));
  const today = new Date();
  const lastMon = startOfWeek(today);
  const totalWeeks = Math.max(
    1,
    Math.round((lastMon.getTime() - planStart.getTime()) / (7 * 86_400_000)) + 1,
  );
  const rows: WeekRow[] = [];

  for (let i = 0; i < totalWeeks; i++) {
    const mon = new Date(planStart);
    mon.setDate(planStart.getDate() + i * 7);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    const monIso = toISODate(mon);
    const sunIso = toISODate(sun);
    const row: WeekRow = {
      label: `${mon.getMonth() + 1}/${mon.getDate()}`,
      weekKey: monIso,
      swim: 0,
      bike: 0,
      run: 0,
      brick: 0,
      strength: 0,
    };
    for (const s of sessions) {
      if (s.date < monIso || s.date > sunIso) continue;
      row[s.type] += s.duration / 3600;
    }
    rows.push(row);
  }

  return rows;
}

export function VolumeProgression({ sessions, settings }: Props) {
  const data = buildWeeks(sessions, settings);
  const phaseInfo = settings
    ? (() => {
        const phases = computePhases(settings.planStartDate, settings.raceDate);
        const p = currentPhase(phases);
        return { phases, current: p };
      })()
    : null;

  const currentTarget = phaseInfo ? TARGETS[phaseInfo.current.phase.name].weeklyHours : null;

  const weekTotals = data.map((w) => w.swim + w.bike + w.run + w.brick + w.strength);
  const latestH = weekTotals[weekTotals.length - 1] ?? 0;
  const peakH = weekTotals.length ? Math.max(...weekTotals) : 0;
  const srSummary =
    data.length === 0
      ? 'No volume data yet — configure a race in Settings to begin tracking.'
      : `Weekly volume across ${data.length} weeks of the plan. Latest week ${latestH.toFixed(1)} hours${
          currentTarget ? `, against current phase target ${currentTarget} hours` : ''
        }. Peak week ${peakH.toFixed(1)} hours.`;

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">volume progression</span>
        <span className="kicker text-ink-muted">
          {phaseInfo
            ? `${phaseInfo.current.phase.name.toLowerCase()} target · ${currentTarget}h`
            : 'configure a race to see phase targets'}
        </span>
      </header>

      {data.length === 0 ? (
        <p className="empty-state">
          no plan configured
        </p>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
              <CartesianGrid stroke="var(--rule)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={TICK}
                axisLine={{ stroke: 'var(--rule)' }}
                tickLine={false}
              />
              <YAxis
                tick={TICK}
                axisLine={false}
                tickLine={false}
                width={32}
                tickFormatter={(v) => `${v}h`}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={tooltipLabelStyle}
                cursor={{ fill: 'var(--paper-2)' }}
                formatter={(value: number, name: string) => [`${value.toFixed(1)}h`, name]}
              />
              {currentTarget && (
                <ReferenceLine
                  y={currentTarget}
                  stroke="var(--accent)"
                  strokeDasharray="3 3"
                />
              )}
              <Bar dataKey="swim"     stackId="vol" fill={TINTS.swim} />
              <Bar dataKey="bike"     stackId="vol" fill={TINTS.bike} />
              <Bar dataKey="run"      stackId="vol" fill={TINTS.run} />
              <Bar dataKey="brick"    stackId="vol" fill={TINTS.brick} />
              <Bar dataKey="strength" stackId="vol" fill={TINTS.strength} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      {data.length > 0 && (
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-caption">
          {(['swim', 'bike', 'run', 'brick', 'strength'] as const).map((d) => (
            <li key={d} className="flex items-center gap-2 caps">
              <span
                className="inline-block w-3 h-2"
                style={{ background: TINTS[d] }}
                aria-hidden
              />
              {d}
            </li>
          ))}
        </ul>
      )}
      <p className="sr-only">{srSummary}</p>
    </section>
  );
}

const tooltipStyle: React.CSSProperties = {
  background: 'var(--paper)',
  border: '1px solid var(--rule)',
  borderRadius: 0,
  fontFamily: 'Sora',
  fontSize: 12,
  color: 'var(--ink)',
};
const tooltipLabelStyle: React.CSSProperties = { color: 'var(--ink-muted)' };

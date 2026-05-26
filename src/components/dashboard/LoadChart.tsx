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
import type { Session } from '@/lib/db';
import type { PhaseName } from '@/lib/phase';
import { TARGETS } from '@/lib/readiness';
import { startOfWeek, toISODate } from '@/lib/fmt';

interface Props {
  sessions: Session[];
  phase: PhaseName;
  weeks?: number;
}

const SECONDS_TO_HOURS = 1 / 3600;

interface WeekRow {
  label: string;
  weekKey: string;
  swim: number;
  bike: number;
  run: number;
  brick: number;
  strength: number;
}

function buildWeeks(sessions: Session[], weeks: number, today: Date): WeekRow[] {
  const currentMon = startOfWeek(today);
  const rows: WeekRow[] = [];

  for (let i = weeks - 1; i >= 0; i--) {
    const mon = new Date(currentMon);
    mon.setDate(mon.getDate() - i * 7);
    const monIso = toISODate(mon);
    const sun = new Date(mon);
    sun.setDate(sun.getDate() + 6);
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
      row[s.type] += s.duration * SECONDS_TO_HOURS;
    }

    rows.push(row);
  }

  return rows;
}

export function LoadChart({ sessions, phase, weeks = 8 }: Props) {
  const data = buildWeeks(sessions, weeks, new Date());
  const target = TARGETS[phase].weeklyHours;

  const fills = {
    swim: 'var(--swim)',
    bike: 'var(--bike)',
    run: 'var(--run)',
    brick: 'var(--brick)',
    strength: 'var(--strength)',
  };

  const weekTotals = data.map((d) => d.swim + d.bike + d.run + d.brick + d.strength);
  const totalH = weekTotals.reduce((s, w) => s + w, 0);
  const avgH = weekTotals.length ? totalH / weekTotals.length : 0;
  const latestH = weekTotals[weekTotals.length - 1] ?? 0;
  const srSummary = `Weekly training load over the last ${weeks} weeks. Total ${totalH.toFixed(1)} hours, averaging ${avgH.toFixed(1)} hours per week. Latest week: ${latestH.toFixed(1)} hours against a ${phase}-phase target of ${target} hours.`;

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">weekly load</span>
        <span className="kicker text-ink-muted">
          last {weeks} weeks · target{' '}
          <span className="data not-italic text-ink">{target}h</span>
        </span>
      </header>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 8, bottom: 8, left: 0 }}>
            <CartesianGrid stroke="var(--rule)" strokeDasharray="0" vertical={false} />
            <XAxis
              dataKey="label"
              axisLine={{ stroke: 'var(--rule)' }}
              tickLine={false}
              tick={{ fill: 'var(--ink-faint)', fontFamily: 'IBM Plex Mono', fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--ink-faint)', fontFamily: 'IBM Plex Mono', fontSize: 11 }}
              width={32}
              tickFormatter={(v) => `${v}h`}
            />
            <Tooltip
              cursor={{ fill: 'var(--paper-2)' }}
              contentStyle={{
                background: 'var(--paper)',
                border: '1px solid var(--rule)',
                borderRadius: 0,
                fontFamily: 'IBM Plex Mono',
                fontSize: 12,
                color: 'var(--ink)',
              }}
              labelStyle={{ color: 'var(--ink-muted)' }}
              formatter={(value: number, name: string) => [`${value.toFixed(1)}h`, name]}
            />
            <ReferenceLine
              y={target}
              stroke="var(--accent)"
              strokeDasharray="3 3"
              ifOverflow="extendDomain"
            />
            <Bar dataKey="swim" stackId="load" fill={fills.swim} />
            <Bar dataKey="bike" stackId="load" fill={fills.bike} />
            <Bar dataKey="run" stackId="load" fill={fills.run} />
            <Bar dataKey="brick" stackId="load" fill={fills.brick} />
            <Bar dataKey="strength" stackId="load" fill={fills.strength} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="sr-only">{srSummary}</p>

      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-caption">
        {(['swim', 'bike', 'run', 'brick', 'strength'] as const).map((d) => (
          <li key={d} className="flex items-center gap-2 caps">
            <span
              className="inline-block w-3 h-2"
              style={{ background: fills[d] }}
              aria-hidden
            />
            {d}
          </li>
        ))}
      </ul>
    </section>
  );
}

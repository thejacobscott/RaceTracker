import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Session, Settings } from '@/lib/db';
import { IM703, fmtDuration, parseTargetMinutes } from '@/lib/fmt';

interface Props {
  sessions: Session[];
  settings: Settings | null;
}

interface Point {
  date: string;
  pace: number;
}

const TICK = { fill: 'var(--ink-faint)', fontFamily: 'Sora', fontSize: 11 } as const;

function paceAxisLabel(seconds: number): string {
  return fmtDuration(seconds);
}

function buildSeries(
  sessions: Session[],
  predicate: (s: Session) => boolean,
  paceOf: (s: Session) => number | undefined,
): Point[] {
  const points: Point[] = [];
  for (const s of sessions) {
    if (!predicate(s)) continue;
    const pace = paceOf(s);
    if (pace === undefined || !Number.isFinite(pace) || pace <= 0) continue;
    points.push({ date: s.date, pace: Math.round(pace) });
  }
  return points.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function PaceTrends({ sessions, settings }: Props) {
  const swimSeries = buildSeries(
    sessions,
    (s) => s.type === 'swim' && s.distance > 100 && s.duration > 0,
    (s) => (s.duration / s.distance) * 100,
  );
  const runSeries = buildSeries(
    sessions,
    (s) => s.type === 'run' && s.distance >= 1 && s.duration > 0,
    (s) => s.duration / s.distance,
  );
  const bikeSeries = buildSeries(
    sessions,
    (s) => s.type === 'bike' && s.distance >= 1 && s.duration > 0,
    (s) => s.distance / (s.duration / 3600), // mph (higher is better)
  );

  const swimGoal = settings ? (parseTargetMinutes(settings.swimTarget) * 60 / IM703.swimMeters) * 100 : 0;
  const runGoal = settings ? (parseTargetMinutes(settings.runTarget) * 60) / IM703.runMiles : 0;
  const bikeGoal = settings ? IM703.bikeMiles / (parseTargetMinutes(settings.bikeTarget) / 60) : 0;

  return (
    <section className="space-y-8">
      <header className="flex items-baseline justify-between">
        <span className="caps">pace trends</span>
        <span className="kicker text-ink-muted">per session · goal as dashed</span>
      </header>

      <PaneSwim data={swimSeries} goal={swimGoal} />
      <PaneRun data={runSeries} goal={runGoal} />
      <PaneBike data={bikeSeries} goal={bikeGoal} />

      <p className="sr-only">
        Pace trends across three disciplines.
        {' '}Swim: {swimSeries.length} sessions{swimGoal > 0 ? `, goal ${fmtDuration(swimGoal)} per 100 meters` : ''}.
        {' '}Run: {runSeries.length} sessions{runGoal > 0 ? `, goal ${fmtDuration(runGoal)} per mile` : ''}.
        {' '}Bike: {bikeSeries.length} sessions{bikeGoal > 0 ? `, goal ${bikeGoal.toFixed(1)} mph` : ''}.
      </p>
    </section>
  );
}

function ChartFrame({
  label,
  hint,
  empty,
  children,
}: {
  label: string;
  hint: string;
  empty: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between border-b border-rule pb-1">
        <span className="caps text-ink-muted">{label}</span>
        <span className="kicker text-ink-faint">{hint}</span>
      </div>
      {empty ? (
        <p className="font-display italic text-ink-faint text-[0.9375rem] py-8">no data yet</p>
      ) : (
        <div className="h-44">{children}</div>
      )}
    </div>
  );
}

function PaneSwim({ data, goal }: { data: Point[]; goal: number }) {
  return (
    <ChartFrame
      label="swim · seconds per 100m"
      hint={goal ? `goal ${fmtDuration(goal)}/100m` : 'goal —'}
      empty={data.length === 0}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid stroke="var(--rule)" vertical={false} />
          <XAxis dataKey="date" tick={TICK} axisLine={{ stroke: 'var(--rule)' }} tickLine={false} />
          <YAxis
            domain={['auto', 'auto']}
            tick={TICK}
            axisLine={false}
            tickLine={false}
            width={48}
            tickFormatter={paceAxisLabel}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={tooltipLabelStyle}
            formatter={(value: number) => [`${fmtDuration(value)}/100m`, 'pace']}
          />
          {goal > 0 && (
            <ReferenceLine y={goal} stroke="var(--accent)" strokeDasharray="3 3" />
          )}
          <Line
            type="monotone"
            dataKey="pace"
            stroke="var(--swim)"
            strokeWidth={1.5}
            dot={{ r: 2.5, fill: 'var(--swim)' }}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

function PaneRun({ data, goal }: { data: Point[]; goal: number }) {
  return (
    <ChartFrame
      label="run · seconds per mile"
      hint={goal ? `goal ${fmtDuration(goal)}/mi` : 'goal —'}
      empty={data.length === 0}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid stroke="var(--rule)" vertical={false} />
          <XAxis dataKey="date" tick={TICK} axisLine={{ stroke: 'var(--rule)' }} tickLine={false} />
          <YAxis
            domain={['auto', 'auto']}
            tick={TICK}
            axisLine={false}
            tickLine={false}
            width={48}
            tickFormatter={paceAxisLabel}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={tooltipLabelStyle}
            formatter={(value: number) => [`${fmtDuration(value)}/mi`, 'pace']}
          />
          {goal > 0 && <ReferenceLine y={goal} stroke="var(--accent)" strokeDasharray="3 3" />}
          <Line
            type="monotone"
            dataKey="pace"
            stroke="var(--run)"
            strokeWidth={1.5}
            dot={{ r: 2.5, fill: 'var(--run)' }}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

function PaneBike({ data, goal }: { data: Point[]; goal: number }) {
  return (
    <ChartFrame
      label="bike · miles per hour"
      hint={goal ? `goal ${goal.toFixed(1)} mph` : 'goal —'}
      empty={data.length === 0}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid stroke="var(--rule)" vertical={false} />
          <XAxis dataKey="date" tick={TICK} axisLine={{ stroke: 'var(--rule)' }} tickLine={false} />
          <YAxis
            domain={['dataMin - 1', 'dataMax + 1']}
            allowDecimals={false}
            tick={TICK}
            axisLine={false}
            tickLine={false}
            width={48}
            tickFormatter={(v) => `${v}`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={tooltipLabelStyle}
            formatter={(value: number) => [`${value.toFixed(1)} mph`, 'speed']}
          />
          {goal > 0 && <ReferenceLine y={goal} stroke="var(--accent)" strokeDasharray="3 3" />}
          <Line
            type="monotone"
            dataKey="pace"
            stroke="var(--bike)"
            strokeWidth={1.5}
            dot={{ r: 2.5, fill: 'var(--bike)' }}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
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

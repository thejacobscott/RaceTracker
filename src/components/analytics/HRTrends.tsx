import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Session, Settings } from '@/lib/db';

interface Props {
  sessions: Session[];
  settings: Settings | null;
}

interface HRPoint {
  date: string;
  avg?: number;
  max?: number;
}

const TICK = { fill: 'var(--ink-faint)', fontFamily: 'Sora', fontSize: 11 } as const;

export function HRTrends({ sessions, settings }: Props) {
  const data: HRPoint[] = sessions
    .filter((s) => s.avgHr !== undefined || s.maxHr !== undefined)
    .map((s) => ({ date: s.date, avg: s.avgHr, max: s.maxHr }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));

  const restingHr = settings?.restingHr;

  const avgs = data.map((d) => d.avg).filter((v): v is number => v !== undefined);
  const maxes = data.map((d) => d.max).filter((v): v is number => v !== undefined);
  const avgRange = avgs.length ? `${Math.min(...avgs)}–${Math.max(...avgs)}` : null;
  const maxRange = maxes.length ? `${Math.min(...maxes)}–${Math.max(...maxes)}` : null;
  const srSummary =
    data.length === 0
      ? 'No heart-rate data logged yet.'
      : `Heart rate across ${data.length} sessions. ${
          avgRange ? `Average HR ranges ${avgRange} bpm. ` : ''
        }${maxRange ? `Max HR ranges ${maxRange} bpm. ` : ''}${
          restingHr ? `Resting HR ${restingHr} bpm.` : ''
        }`.trim();

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">heart rate trends</span>
        <span className="kicker text-ink-muted">avg + max per session</span>
      </header>

      {data.length === 0 ? (
        <p className="font-display italic text-ink-faint text-[0.9375rem] py-8">
          log a few sessions with heart rate data first
        </p>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
              <CartesianGrid stroke="var(--rule)" vertical={false} />
              <XAxis dataKey="date" tick={TICK} axisLine={{ stroke: 'var(--rule)' }} tickLine={false} />
              <YAxis
                tick={TICK}
                axisLine={false}
                tickLine={false}
                width={40}
                domain={['auto', 'auto']}
                tickFormatter={(v) => `${v}`}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={tooltipLabelStyle}
                formatter={(value: number, name: string) => [`${value} bpm`, name]}
              />
              {restingHr && (
                <ReferenceLine
                  y={restingHr}
                  stroke="var(--ink-faint)"
                  strokeDasharray="2 4"
                  label={{ value: `rest ${restingHr}`, fill: 'var(--ink-faint)', fontSize: 10, position: 'right' }}
                />
              )}
              <Line
                type="monotone"
                dataKey="avg"
                name="avg"
                stroke="var(--ink)"
                strokeWidth={1.5}
                dot={{ r: 2.5, fill: 'var(--ink)' }}
                connectNulls
              />
              <Scatter dataKey="max" name="max" fill="var(--ink-muted)" shape="circle" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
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

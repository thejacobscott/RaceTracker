import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Session } from '@/lib/db';
import { computeAcwr, computeAcwrSeries, type AcwrZone } from '@/lib/acwr';

interface Props {
  sessions: Session[];
}

const TICK = { fill: 'var(--ink-faint)', fontFamily: 'Sora', fontSize: 11 } as const;

const ZONE_LABEL: Record<AcwrZone, string> = {
  detraining: 'detraining — load is dropping',
  sweet: 'sweet spot — keep it up',
  caution: 'caution — load ramping fast',
  danger: 'danger — pull back this week',
};

const ZONE_COLOR: Record<AcwrZone, string> = {
  detraining: 'text-ink-muted',
  sweet: 'text-run',
  caution: 'text-bike',
  danger: 'text-accent',
};

export function TrainingLoadACWR({ sessions }: Props) {
  const series = computeAcwrSeries(sessions, 90);
  const summary = computeAcwr(sessions);
  const hasData = series.some((d) => d.ratio > 0);

  const srSummary = !hasData
    ? 'Not enough data yet — log roughly 14 days of sessions to see the acute/chronic ratio.'
    : `Acute-to-chronic workload ratio over the last 90 days. Current ratio ${summary.ratio.toFixed(2)} — ${ZONE_LABEL[summary.zone]}. Acute load ${summary.acute.toFixed(0)} arbitrary units, chronic load ${summary.chronic.toFixed(0)} arbitrary units.`;

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">training load · acwr</span>
        <span className="kicker text-ink-muted">last 90 days · acute ÷ chronic</span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-6 items-start">
        <div className="md:col-span-1 space-y-3">
          <div className="data font-light text-[4.5rem] leading-none tracking-tight text-ink">
            {summary.ratio > 0 ? summary.ratio.toFixed(2) : '—'}
          </div>
          <div className={`caps ${ZONE_COLOR[summary.zone]}`}>
            {summary.zone === 'sweet' ? 'sweet spot' : summary.zone}
          </div>
          <p className="font-display italic text-ink-muted text-[1rem] max-w-xs">
            {ZONE_LABEL[summary.zone]}
          </p>
          <dl className="pt-2 space-y-1 text-caption">
            <Row label="acute (7d)" value={`${summary.acute.toFixed(0)} au`} />
            <Row label="chronic (28d ÷ 4)" value={`${summary.chronic.toFixed(0)} au`} />
          </dl>
        </div>

        <div className="md:col-span-2 h-64">
          {!hasData ? (
            <p className="font-display italic text-ink-faint text-[0.9375rem] py-8">
              log ~14+ days of sessions to see your acute/chronic ratio
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
                <CartesianGrid stroke="var(--rule)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={TICK}
                  axisLine={{ stroke: 'var(--rule)' }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                  domain={[0, (max: number) => Math.max(2, Math.ceil(max * 1.1))]}
                  allowDataOverflow={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={tooltipLabelStyle}
                  formatter={(value: number) => [value.toFixed(2), 'ratio']}
                />
                {/* Detraining band (0 – 0.6) — load is dropping */}
                <ReferenceArea y1={0} y2={0.6} fill="var(--ink-faint)" fillOpacity={0.06} />
                {/* Sweet zone band (0.6 – 1.3) — matches acwr.ts classification */}
                <ReferenceArea y1={0.6} y2={1.3} fill="var(--run)" fillOpacity={0.08} />
                {/* Caution band (1.3 – 1.5) */}
                <ReferenceArea y1={1.3} y2={1.5} fill="var(--bike)" fillOpacity={0.08} />
                {/* Danger band (1.5+) */}
                <ReferenceArea y1={1.5} y2={10} fill="var(--accent)" fillOpacity={0.08} />
                <ReferenceLine y={1.0} stroke="var(--ink-faint)" strokeDasharray="2 4" />
                <Line
                  type="monotone"
                  dataKey="ratio"
                  stroke="var(--ink)"
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
      <p className="sr-only">{srSummary}</p>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <dt className="caps text-ink-faint">{label}</dt>
      <dd className="data text-ink-muted">{value}</dd>
    </div>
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

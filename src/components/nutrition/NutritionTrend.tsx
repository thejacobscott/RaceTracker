import {
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { RaceNutritionLog, Session } from '@/lib/db';
import { CARB_GOAL_G, GUT_FEEL_COLORS, GUT_FEEL_LABELS } from '@/lib/nutrition';

interface Props {
  logs: RaceNutritionLog[];
  sessions: Session[];
}

interface Point {
  date: string;
  dateNum: number;
  carbs: number;
  gutFeel: 1 | 2 | 3 | 4 | 5;
  rideId: string;
  fill: string;
}

const TICK = { fill: 'var(--ink-faint)', fontFamily: 'Sora', fontSize: 11 } as const;

export function NutritionTrend({ logs, sessions }: Props) {
  const sessionById = new Map(sessions.map((s) => [s.id, s]));
  const data: Point[] = logs
    .map((l) => {
      const s = sessionById.get(l.rideSessionId);
      if (!s) return null;
      return {
        date: s.date,
        dateNum: new Date(s.date + 'T00:00:00').getTime(),
        carbs: l.carbsPerHour,
        gutFeel: l.gutFeel,
        rideId: s.id,
        fill: GUT_FEEL_COLORS[l.gutFeel],
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a!.dateNum - b!.dateNum)) as Point[];

  const carbsValues = data.map((d) => d.carbs);
  const srSummary =
    data.length === 0
      ? 'No bike-nutrition logs yet — log a long ride to see the trend.'
      : `Carbs per hour across ${data.length} long rides. Range ${Math.min(...carbsValues)}–${Math.max(...carbsValues)} grams per hour. Goal band ${CARB_GOAL_G.low}–${CARB_GOAL_G.high} grams per hour.`;

  return (
    <section className="space-y-4">
      <header className="flex items-baseline justify-between">
        <span className="caps">carbs per hour</span>
        <span className="kicker text-ink-muted">
          goal band <span className="data not-italic text-ink">{CARB_GOAL_G.low}–{CARB_GOAL_G.high} g/h</span> · dots colored by gut
        </span>
      </header>

      {data.length === 0 ? (
        <p className="font-display italic text-ink-faint text-[0.9375rem] py-8">
          log a long ride's nutrition to see the trend
        </p>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
              <CartesianGrid stroke="var(--rule)" vertical={false} />
              <XAxis
                dataKey="dateNum"
                type="number"
                domain={['dataMin', 'dataMax']}
                tick={TICK}
                axisLine={{ stroke: 'var(--rule)' }}
                tickLine={false}
                tickFormatter={(t) => {
                  const d = new Date(t);
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                }}
              />
              <YAxis
                dataKey="carbs"
                type="number"
                domain={[0, (max: number) => Math.max(110, Math.ceil((max + 10) / 10) * 10)]}
                tick={TICK}
                axisLine={false}
                tickLine={false}
                width={42}
                tickFormatter={(v) => `${v}g`}
              />
              <ReferenceArea
                y1={CARB_GOAL_G.low}
                y2={CARB_GOAL_G.high}
                fill="var(--accent-soft)"
                fillOpacity={0.15}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const p = payload[0].payload as Point;
                  const d = new Date(p.dateNum);
                  return (
                    <div
                      style={{
                        background: 'var(--paper)',
                        border: '1px solid var(--rule)',
                        padding: '8px 10px',
                        fontFamily: 'Sora',
                        fontSize: 12,
                        color: 'var(--ink)',
                      }}
                    >
                      <div style={{ color: 'var(--ink-muted)', marginBottom: 4 }}>
                        {d.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                      <div>
                        <strong>{p.carbs}</strong> g carbs/h
                      </div>
                      <div style={{ color: p.fill }}>
                        gut: {p.gutFeel} · {GUT_FEEL_LABELS[p.gutFeel]}
                      </div>
                    </div>
                  );
                }}
              />
              <Scatter
                data={data}
                shape={(props: { cx?: number; cy?: number; payload?: Point }) => {
                  const { cx, cy, payload } = props;
                  if (cx === undefined || cy === undefined || !payload) return <g />;
                  return (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={6}
                      fill={payload.fill}
                      stroke="var(--paper)"
                      strokeWidth={1.5}
                    />
                  );
                }}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="sr-only">{srSummary}</p>

      <ul className="flex flex-wrap gap-x-5 gap-y-1 pt-2">
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <li key={n} className="flex items-center gap-1.5">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ background: GUT_FEEL_COLORS[n] }}
              aria-hidden
            />
            <span className="caps text-ink-faint">
              <span className="data not-italic text-ink-muted">{n}</span> {GUT_FEEL_LABELS[n]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

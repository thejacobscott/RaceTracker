import type { CSSProperties } from 'react';

/**
 * Shared Recharts styling — single source of truth for the six chart
 * components in Analytics + Dashboard + Nutrition. Keeps tick fonts,
 * grid strokes, and tooltip chrome from drifting across charts.
 *
 * Convention: all numerals in charts are Sora (matches the rest of the app).
 * If a chart wants to override one value, spread the constant first:
 *   tick={{ ...CHART_TICK, fontSize: 12 }}
 */

/** Axis tick text — Sora, ink-faint, 11px. */
export const CHART_TICK = {
  fill: 'var(--ink-faint)',
  fontFamily: 'Sora',
  fontSize: 11,
} as const;

/** Visible axis line (X axis usually; Y is typically axisLine={false}). */
export const CHART_AXIS_LINE = { stroke: 'var(--rule)' } as const;

/** Grid — horizontal hairlines only; vertical false to avoid a graph-paper look. */
export const CHART_GRID = {
  stroke: 'var(--rule)',
  vertical: false,
} as const;

/** Tooltip panel — cream paper, hairline border, no radius, Sora 12px. */
export const TOOLTIP_STYLE: CSSProperties = {
  background: 'var(--paper)',
  border: '1px solid var(--rule)',
  borderRadius: 0,
  fontFamily: 'Sora',
  fontSize: 12,
  color: 'var(--ink)',
};

/** Tooltip label (the date / x-axis value above each row). */
export const TOOLTIP_LABEL_STYLE: CSSProperties = {
  color: 'var(--ink-muted)',
};

/** Bar / cursor highlight color — subtle paper tone. */
export const CHART_CURSOR = { fill: 'var(--paper-2)' } as const;

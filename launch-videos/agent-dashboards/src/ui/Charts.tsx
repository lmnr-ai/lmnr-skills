import { Ellipsis, GripVertical } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { DAILY, DAYS, money, MODELS, TOTAL, TRACES } from '../data';
import { overlayBg, type ClickState } from './Cursor';
import { C } from './theme';

/** components/dashboards/chart.tsx + chart-header.tsx: bordered card, grip, title, "More options". */
export function ChartCard({ name, box, menu, children }: { name: string; box: { x: number; y: number; w: number; h: number }; menu?: ClickState; children: ReactNode }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        boxSizing: 'border-box',
        border: `1px solid ${C.s450}`,
        borderRadius: 8,
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, height: 24 }}>
        <GripVertical size={16} color={C.muted} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 16, fontWeight: 500, color: C.fg2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</span>
        <span style={{ marginLeft: 'auto', width: 24, height: 24, borderRadius: 6, display: 'grid', placeItems: 'center', color: C.muted, background: overlayBg(menu ?? 'idle') }}>
          <Ellipsis size={16} />
        </span>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{children}</div>
    </div>
  );
}

/** value-chart.tsx: one cell of the first row, centred, font-medium tabular-nums, sized to fill the card. */
export function ValueChart({ size }: { size: number }) {
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontSize: size, lineHeight: 1.25, fontWeight: 500, fontVariantNumeric: 'tabular-nums', color: C.fg, letterSpacing: -0.5 }}>{money(TOTAL)}</span>
    </div>
  );
}

const tickLabel: CSSProperties = { position: 'absolute', fontSize: 12, color: C.muted, whiteSpace: 'nowrap', lineHeight: '14px' };

/** Shared axes for the time series: y ticks on the left, every other day under the plot. */
function Axes({ w, h, max, step, children }: { w: number; h: number; max: number; step: number; children: (sx: (i: number, n: number) => number, sy: (v: number) => number, pw: number, ph: number) => ReactNode }) {
  const left = 32;
  const bottom = 22;
  const pw = w - left - 4;
  const ph = h - bottom - 8;
  const sy = (v: number) => 8 + ph - (v / max) * ph;
  const sx = (i: number, n: number) => left + (n === 1 ? pw / 2 : (i / (n - 1)) * pw);
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      {ticks.map((v) => (
        <span key={v} style={{ ...tickLabel, right: w - left + 8, top: sy(v) - 7, textAlign: 'right' }}>
          {v}
        </span>
      ))}
      {children(sx, sy, pw, ph)}
      {DAYS.map((d, i) =>
        i % 2 === 0 ? (
          <span key={d} style={{ ...tickLabel, top: h - 16, left: sx(i, DAYS.length), transform: 'translateX(-50%)' }}>
            {d}
          </span>
        ) : null,
      )}
    </div>
  );
}

/** Cost per model, one line per model (--chart-1..4). `draw` 0→1 reveals the lines left to right. */
export function LineChart({ w, h, draw = 1 }: { w: number; h: number; draw?: number }) {
  return (
    <Axes w={w} h={h} max={120} step={30}>
      {(sx, sy) => (
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <clipPath id={`draw-${w}`}>
              <rect x={0} y={0} width={32 + (w - 36) * draw + 2} height={h} />
            </clipPath>
          </defs>
          <g clipPath={`url(#draw-${w})`}>
            {MODELS.map((m, mi) => (
              <polyline
                key={m.name}
                points={DAILY[mi].map((v, i) => `${sx(i, DAYS.length)},${sy(v)}`).join(' ')}
                fill="none"
                stroke={m.color}
                strokeWidth={1.75}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
          </g>
        </svg>
      )}
    </Axes>
  );
}

/** The same query as a stacked bar chart (BarStack): one stack per day, one segment per model. */
export function BarChart({ w, h, grow = 1 }: { w: number; h: number; grow?: number }) {
  return (
    <Axes w={w} h={h} max={240} step={60}>
      {(_sx, sy, pw) => {
        const n = DAYS.length;
        const slot = pw / n;
        const bw = slot * 0.62;
        return (
          <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
            {DAYS.map((_, i) => {
              let acc = 0;
              const x = 32 + slot * i + (slot - bw) / 2;
              return MODELS.map((m, mi) => {
                const v = DAILY[mi][i] * grow;
                const y0 = sy(acc);
                acc += v;
                const y1 = sy(acc);
                const top = mi === MODELS.length - 1;
                return <rect key={`${i}-${mi}`} x={x} y={y1} width={bw} height={Math.max(0, y0 - y1)} fill={m.color} rx={top ? 2 : 0} />;
              });
            })}
          </svg>
        );
      }}
    </Axes>
  );
}

/** horizontal-bar-chart: a row per model, emphasis-2 bar with the label inside, the value right. */
export function HBarChart() {
  const max = MODELS[0].total;
  return (
    <div style={{ marginTop: 4, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', columnGap: 12, rowGap: 4 }}>
      {MODELS.map((m) => (
        <div key={m.name} style={{ display: 'contents' }}>
          <div style={{ position: 'relative', height: 32, display: 'flex', alignItems: 'center' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(m.total / max) * 100}%`, borderRadius: 4, background: C.e2 }} />
            <span style={{ position: 'relative', padding: '0 8px', fontSize: 14, color: C.fg }}>{m.name}</span>
          </div>
          <span style={{ height: 32, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 14, color: C.fg }}>{m.total.toFixed(2)}</span>
        </div>
      ))}
    </div>
  );
}

/** table-chart.tsx: header row, then the rows; long ids truncate. */
export function TableChart() {
  const cols = [
    { k: 'id', w: '30%' },
    { k: 'top_span_name', w: '28%' },
    { k: 'total_cost', w: '21%' },
    { k: 'duration', w: '21%' },
  ];
  const cell: CSSProperties = { padding: '0 8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
  return (
    <div style={{ fontSize: 13, border: `1px solid ${C.s450}`, borderRadius: 6, overflow: 'hidden' }}>
      <div style={{ display: 'flex', height: 32, alignItems: 'center', color: C.muted, borderBottom: `1px solid ${C.s450}`, background: C.s300 }}>
        {cols.map((c) => (
          <span key={c.k} style={{ ...cell, width: c.w }}>
            {c.k}
          </span>
        ))}
      </div>
      {TRACES.slice(0, 6).map((r, i) => (
        <div key={r.id} style={{ display: 'flex', height: 32, alignItems: 'center', color: C.fg2, borderBottom: i < 5 ? `1px solid ${C.s450}` : undefined }}>
          <span style={{ ...cell, width: cols[0].w }}>{r.id}</span>
          <span style={{ ...cell, width: cols[1].w }}>{r.span}</span>
          <span style={{ ...cell, width: cols[2].w }}>{r.cost}</span>
          <span style={{ ...cell, width: cols[3].w }}>{r.duration}</span>
        </div>
      ))}
    </div>
  );
}

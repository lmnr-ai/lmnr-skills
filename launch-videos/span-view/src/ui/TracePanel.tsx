import { ArrowRight, ChevronDown, ChevronsRight, CircleDollarSign, Clock3, Coins, List, Maximize, Minus, Plus, Search, Share, Tag, X } from 'lucide-react';
import { OPENED, SPANS, TRACE_STATS, TURN_STARTS, USER_ASK, type Span } from '../data';
import { INTER } from '../fonts';
import { T } from '../timeline';
import { SpanIcon } from './SpanIcon';
import { C, TRACE_W } from './theme';

/**
 * The trace side panel (trace-view/trace-panel.tsx): header, search, the condensed timeline, the "Transcript" view
 * picker with the trace stats, then the transcript (transcript/item/span-item.tsx): the Input block, LLM rows with a
 * preview line, tool rows inline. Geometry as measured on the running app; row heights are fixed so the cursor can
 * target a row without measuring.
 */
const HEADER_H = 245; // header, search, timeline, view bar (panel coordinates)
const INPUT_H = 57;
const LLM_H = 56;
const TOOL_H = 32;
const PREVIEW_LH = 19.5;
const rowH = (s: Span) => (s.kind === 'LLM' ? LLM_H + ((s.lines ?? 1) - 1) * PREVIEW_LH : TOOL_H);
const gapAbove = (i: number) => (TURN_STARTS.includes(i) ? 16 : 0);

/** Panel-coordinate centre of transcript row i's title line (SPANS index). */
export function rowCenter(i: number) {
  let y = HEADER_H + INPUT_H;
  for (let k = 0; k < i; k++) y += rowH(SPANS[k]) + gapAbove(k + 1);
  return { x: 160, y: y + 18 };
}

const iconBtn = (icon: React.ReactNode) => <span style={{ width: 28, height: 28, display: 'grid', placeItems: 'center', color: C.fg2 }}>{icon}</span>;

const Stat = ({ icon, v }: { icon: React.ReactNode; v: string }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
    {icon}
    {v}
  </span>
);

/** StatsShields, filled variant (stats-shields.tsx). */
export const Stats = ({ dur, tokens, cost }: { dur: string; tokens: string; cost: string }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 10, height: 24, padding: '0 8px', borderRadius: 6, background: C.e1, fontSize: 12, color: C.fg2, whiteSpace: 'nowrap' }}>
    <Stat icon={<Clock3 size={14} />} v={dur} />
    <Stat icon={<Coins size={14} />} v={tokens} />
    <Stat icon={<CircleDollarSign size={14} />} v={cost} />
  </span>
);

/** Condensed timeline: 1 s ticks, the root bar, then each span's bar in order (selected at full opacity). */
const SPAN_T: [number, number][] = [
  [0.02, 1.23], [1.25, 1.43], [1.45, 2.53], [2.55, 2.86], [2.88, 4.25], [4.27, 4.36], [4.27, 4.49], [4.51, 6.35], [6.36, 6.42],
];
function Timeline({ selected }: { selected: number }) {
  const W = TRACE_W - 16;
  const px = (s: number) => 4 + (s / 6.6) * (W - 8);
  return (
    <div style={{ position: 'relative', height: 120, margin: '0 0 0', background: C.e1, overflow: 'hidden' }}>
      {[0, 1, 2, 3, 4, 5, 6].map((s) => (
        <span key={s} style={{ position: 'absolute', left: px(s) + 8, top: 0, bottom: 0, borderLeft: `1px solid ${C.divider}` }}>
          <span style={{ position: 'absolute', left: 3, top: 3, fontSize: 10, color: C.fg2 }}>{s}s</span>
        </span>
      ))}
      <div style={{ position: 'absolute', left: 8, right: 8, top: 26, height: 6, background: 'rgb(28,28,28)' }} />
      <div style={{ position: 'absolute', left: px(0) + 8, width: px(6.42) - px(0), top: 26, height: 6, borderRadius: 2, background: C.bar.DEFAULT, opacity: 0.6 }} />
      {SPANS.map((s, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: px(SPAN_T[i][0]) + 8,
            width: Math.max(3, px(SPAN_T[i][1]) - px(SPAN_T[i][0])),
            top: 34,
            height: 6,
            borderRadius: 2,
            background: s.error ? C.bar.error : C.bar[s.kind],
            opacity: i === selected ? 1 : 0.6,
          }}
        />
      ))}
      <span style={{ position: 'absolute', right: 6, top: 4, width: 26, height: 26, display: 'grid', placeItems: 'center', color: C.fg2 }}>
        <X size={14} />
      </span>
      <span style={{ position: 'absolute', right: 8, bottom: 8, display: 'flex', gap: 6 }}>
        <span style={{ display: 'flex', alignItems: 'center', height: 24, padding: '0 8px', borderRadius: 6, border: `1px solid ${C.divider}`, fontSize: 12, color: C.muted }}>$ Cost heatmap</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, height: 24, padding: '0 6px', borderRadius: 6, border: `1px solid ${C.divider}`, color: C.muted }}>
          <Plus size={12} /> <Minus size={12} />
        </span>
      </span>
    </div>
  );
}

function SpanRow({ s, o, selected }: { s: Span; o: number; selected: boolean }) {
  const inline = s.kind === 'TOOL';
  return (
    <div
      style={{
        height: rowH(s),
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        padding: '6px 8px 6px 6px',
        borderLeft: `2px solid ${selected ? C.primary : C.divider}`,
        background: selected ? 'rgba(208,114,81,0.15)' : undefined,
        opacity: o,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, height: 20 }}>
        <SpanIcon s={s} />
        <span style={{ fontWeight: 500, fontSize: 13, whiteSpace: 'nowrap', flex: 'none' }}>{s.name}</span>
        {inline && <span style={{ fontSize: 13, color: C.fg2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{s.preview}</span>}
        <span style={{ marginLeft: 'auto', flex: 'none', fontSize: 12, color: C.muted, display: 'flex', gap: 8 }}>
          <Stat icon={<Clock3 size={12} />} v={s.dur} />
          {s.tokens && <Stat icon={<Coins size={12} />} v={s.tokens} />}
          {s.cost && <Stat icon={<CircleDollarSign size={12} />} v={s.cost} />}
        </span>
      </div>
      {!inline && (
        <div style={{ paddingLeft: 28, fontSize: 13, lineHeight: `${PREVIEW_LH}px`, color: C.fg2, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: s.lines ?? 1, WebkitBoxOrient: 'vertical' }}>{s.preview}</div>
      )}
    </div>
  );
}

export function TracePanel({ t, x, h }: { t: number; x: number; h: number }) {
  // the transcript arrives one row at a time (hard cuts) on "Open any LLM call"
  const shown = (i: number) => (t >= T.rowsIn + i * T.rowGap ? 1 : 0);
  const selected = t >= T.clickLlm ? OPENED : -1;
  return (
    <div style={{ position: 'absolute', left: x, top: 0, width: TRACE_W, height: h, background: C.bg, borderLeft: `1px solid ${C.divider}`, fontFamily: INTER, color: C.fg, overflow: 'hidden', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 28, margin: '6px 8px 0' }}>
        {iconBtn(<ChevronsRight size={16} />)}
        {iconBtn(<Maximize size={16} />)}
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0 8px', fontSize: 16, fontWeight: 500 }}>
          Trace <ChevronDown size={16} />
        </span>
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          {iconBtn(<Tag size={16} />)}
          {iconBtn(<Share size={16} />)}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 32, margin: '8px 8px', padding: '0 10px', borderRadius: 6, border: `1px solid ${C.divider}`, background: C.e1, color: C.muted, fontSize: 12, boxSizing: 'border-box' }}>
        <Search size={14} /> Search text, name, id, tags...
      </div>
      <Timeline selected={selected} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 43, boxSizing: 'border-box', padding: '0 8px', borderTop: `1px solid ${C.divider}`, borderBottom: `1px solid ${C.divider}` }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, height: 26, padding: '0 8px', borderRadius: 6, background: C.e1, fontSize: 12, fontWeight: 500 }}>
          <List size={14} /> Transcript <ChevronDown size={14} />
        </span>
        <Stats {...TRACE_STATS} />
      </div>
      <div style={{ position: 'absolute', top: HEADER_H, left: 0, right: 0 }}>
        <div style={{ height: INPUT_H, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 8px 8px 6px', background: 'rgba(96,165,250,0.05)', borderLeft: `2px solid ${C.divider}`, opacity: shown(0) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 20, height: 20, borderRadius: 4, background: C.blueIcon, display: 'grid', placeItems: 'center' }}>
              <ArrowRight size={14} color="#fff" />
            </span>
            <span style={{ fontWeight: 500, fontSize: 14 }}>Input</span>
            <span style={{ marginLeft: 'auto', fontSize: 12, color: C.muted }}>14:02:11</span>
          </div>
          <div style={{ paddingLeft: 28, fontSize: 13, lineHeight: '17px', color: C.fg2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{USER_ASK}</div>
        </div>
        {SPANS.map((s, i) => (
          <div key={i} style={{ marginTop: gapAbove(i) }}>
            <SpanRow s={s} o={shown(i + 1)} selected={i === selected} />
          </div>
        ))}
      </div>
    </div>
  );
}

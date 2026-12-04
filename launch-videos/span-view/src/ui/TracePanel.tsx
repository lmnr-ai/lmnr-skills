import { ArrowRight, ChevronDown, ChevronsRight, CircleDollarSign, Clock3, Coins, Maximize, Share2, Tag } from 'lucide-react';
import { OPENED, SPANS, TRACE_STATS, USER_ASK, type Span } from '../data';
import { INTER } from '../fonts';
import { T } from '../timeline';
import { SpanIcon } from './SpanIcon';
import { C, TRACE_W } from './theme';

/**
 * The trace side panel (trace-view/trace-panel.tsx): header, "Transcript" view picker with the trace stats, then the
 * transcript (transcript/item/span-item.tsx): the Input block, LLM rows with their output preview, tool rows inline.
 * Row heights are fixed so the cursor can target a row without measuring.
 */
const HEADER_H = 76; // header rows + view picker row, panel coordinates
const INPUT_H = 57;
const LLM_H = 53;
const TOOL_H = 32;
const rowH = (s: Span) => (s.kind === 'LLM' ? LLM_H : TOOL_H);

/** Panel-coordinate centre of transcript row i (SPANS index). */
export function rowCenter(i: number) {
  let y = HEADER_H + 1 + INPUT_H;
  for (let k = 0; k < i; k++) y += rowH(SPANS[k]);
  return { x: 150, y: y + 16 };
}

const iconBtn = (icon: React.ReactNode) => <span style={{ width: 28, height: 28, display: 'grid', placeItems: 'center', color: C.fg2 }}>{icon}</span>;

/** StatsShields, filled variant (stats-shields.tsx). */
export const Stats = ({ dur, tokens, cost }: { dur: string; tokens: string; cost: string }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 10, height: 24, padding: '0 8px', borderRadius: 6, background: C.e1, fontSize: 12, color: C.fg2 }}>
    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock3 size={14} />{dur}</span>
    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Coins size={14} />{tokens}</span>
    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><CircleDollarSign size={14} />{cost}</span>
  </span>
);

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
        borderLeft: `2px solid ${selected ? C.primary : 'transparent'}`,
        background: selected ? 'rgba(208,117,78,0.15)' : undefined,
        opacity: o,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, height: 20 }}>
        <SpanIcon s={s} />
        <span style={{ fontWeight: 500, fontSize: 13, whiteSpace: 'nowrap', flex: 'none' }}>{s.name}</span>
        {inline && <span style={{ fontSize: 13, color: C.fg2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{s.preview}</span>}
        <span style={{ marginLeft: 'auto', flex: 'none', fontSize: 12, color: C.muted, display: 'flex', gap: 8 }}>
          <span>{s.dur}</span>
          {s.tokens && <span>{s.tokens}</span>}
        </span>
      </div>
      {!inline && <div style={{ paddingLeft: 28, fontSize: 13, lineHeight: '17px', color: C.fg2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.preview}</div>}
    </div>
  );
}

export function TracePanel({ t, x }: { t: number; x: number }) {
  // the transcript arrives one row at a time (hard cuts) on "Open any LLM call"
  const shown = (i: number) => (t >= T.rowsIn + i * T.rowGap ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: 0, width: TRACE_W, height: '100%', background: C.bg, borderLeft: `1px solid ${C.s450}`, fontFamily: INTER, color: C.fg, overflow: 'hidden', boxSizing: 'border-box' }}>
      <div style={{ height: HEADER_H, boxSizing: 'border-box', padding: '6px 8px 8px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 28 }}>
          {iconBtn(<ChevronsRight size={18} />)}
          {iconBtn(<Maximize size={14} />)}
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0 8px', fontSize: 16, fontWeight: 500 }}>
            Trace <ChevronDown size={16} />
          </span>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
            {iconBtn(<Tag size={14} />)}
            {iconBtn(<Share2 size={14} />)}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 28 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, height: 24, padding: '0 8px', borderRadius: 6, background: C.e1, fontSize: 12, fontWeight: 500 }}>
            Transcript <ChevronDown size={14} />
          </span>
          <Stats {...TRACE_STATS} />
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${C.s450}` }}>
        <div style={{ height: INPUT_H, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 8px 8px 4px', background: 'rgba(96,165,250,0.05)', opacity: shown(0) }}>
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
          <SpanRow key={i} s={s} o={shown(i + 1)} selected={i === OPENED && t >= T.clickLlm} />
        ))}
      </div>
    </div>
  );
}

import { Bolt, CircleAlert, Layers, ListTree, MessageCircle } from 'lucide-react';
import { counts, type Span, type Turn } from '../data';
import { INTER, MONO } from '../fonts';
import { C } from '../ui/theme';
import { W } from './parts';
import { STYLE } from './style';

/**
 * A trace on the dot grid: a header with the same counts the turn's worked row shows (the match-cut lands on
 * it), one 40px row per span, and a footer with its session id. All sizes are whole 40px cells.
 */
export const CELL = 40;
export const TILE_W = 360;


/** Span-type chip as in components/traces/span-type-icon.tsx: white icon on the type colour, red on error. */
export const SpanIcon = ({ s, size = 20 }: { s: Pick<Span, 'kind' | 'error'>; size?: number }) => (
  <span
    style={{
      width: size,
      height: size,
      borderRadius: 4,
      display: 'grid',
      placeItems: 'center',
      background: s.error ? C.redIcon : s.kind === 'LLM' ? C.purpleIcon : C.yellowIcon,
      color: '#fff',
      flex: 'none',
    }}
  >
    {s.error ? <CircleAlert size={size * 0.7} /> : s.kind === 'LLM' ? <MessageCircle size={size * 0.7} /> : <Bolt size={size * 0.7} />}
  </span>
);

/** The worked-row counts (thread/worked-row.tsx), at world scale. */
export const Counts = ({ turn, size = 14, gap = 10 }: { turn: Turn; size?: number; gap?: number }) => {
  const c = counts(turn);
  const item = (icon: React.ReactNode, n: number, color?: string) => (
    <span style={{ display: 'flex', alignItems: 'center', gap: size * 0.3, color }}>
      {icon}
      {n}
    </span>
  );
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap, fontFamily: INTER, fontSize: size * 0.9, color: C.fg2 }}>
      {item(<MessageCircle size={size} color={C.purpleIcon} />, c.llm)}
      {c.tool > 0 && item(<Bolt size={size} color={C.yellowIcon} />, c.tool)}
      {c.errors > 0 && item(<CircleAlert size={size} />, c.errors, C.destructiveText)}
    </span>
  );
};

export const tileH = (turn: Turn, foot = 1) => CELL * (1 + turn.spans.length + foot);

export function TraceTile({
  turn,
  session,
  x,
  y,
  opacity = 1,
  rows = Infinity, // span rows shown so far: they arrive one at a time, each a hard cut
  foot = 1, // 0–1: footer height (collapses once the tile is inside the session)
  hi = [], // per-span highlight 0–1
  dimSession = false,
}: {
  turn: Turn;
  session: string;
  x: number;
  y: number;
  opacity?: number;
  rows?: number;
  foot?: number;
  hi?: number[];
  dimSession?: boolean;
}) {
  const TC = STYLE.tiles;
  const n = Math.min(turn.spans.length, rows);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TILE_W, opacity, fontFamily: INTER }}>
      <div style={{ height: CELL, display: 'flex', alignItems: 'center', background: TC.body }}>
        <div style={{ width: CELL, height: CELL, background: TC.cell, display: 'grid', placeItems: 'center' }}>
          <ListTree size={16} color="#9d9d9d" />
        </div>
        <span style={{ paddingLeft: 12, flex: 1 }}>
          <Counts turn={turn} size={16} />
        </span>
        <span style={{ paddingRight: 12, fontSize: 13, color: W.dim }}>{turn.stats.dur}</span>
      </div>
      <div>
        {turn.spans.slice(0, n).map((s, i) => {
          const h = hi[i] ?? 0;
          return (
            <div
              key={i}
              style={{
                height: CELL,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                borderTop: `1px solid ${TC.rule}`,
                background: h ? `color-mix(in srgb, ${TC.hi} ${h * 100}%, ${TC.body})` : TC.body,
              }}
            >
              <div style={{ width: CELL, height: CELL - 1, display: 'grid', placeItems: 'center', background: TC.head }}>
                <SpanIcon s={s} />
              </div>
              <span style={{ paddingLeft: 12, flex: 1, fontSize: 15, color: s.error ? C.destructiveText : '#e6e6e6', whiteSpace: 'nowrap' }}>{s.name}</span>
              <span style={{ paddingRight: 12, fontSize: 13, color: W.dim }}>{s.dur}</span>
            </div>
          );
        })}
      </div>
      <div style={{ height: CELL * foot, overflow: 'hidden', background: TC.foot, borderTop: foot > 0 ? `1px solid ${TC.rule}` : undefined, boxSizing: 'border-box' }}>
        <div style={{ height: CELL - 1, display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 12, fontFamily: MONO, fontSize: 14, color: dimSession ? W.dim : '#c4c4c4', opacity: foot }}>
          <Layers size={15} color={W.dim} />
          {session}
        </div>
      </div>
    </div>
  );
}

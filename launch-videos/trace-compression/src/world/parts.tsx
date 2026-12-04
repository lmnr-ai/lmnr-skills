import type { CSSProperties, ReactNode } from 'react';
import { INTER, MONO } from '../fonts';
import { Github, Linear, Mail, MessageSquare } from './icons';

/** Laminar diagram palette (see the Laminar diagram reference). */
export const W = {
  bg: '#141414',
  dot: '#2e2e2e',
  tile: '#242424',
  cell: '#222222',
  cellGap: '#191919',
  wire: '#3a3a3a',
  wireDim: '#2c2c2c',
  packet: '#8f8f8f',
  text: '#c4c4c4',
  dim: '#7a7a7a',
  faint: '#4a4a4a',
  blue: '#5b8def',
  yellow: '#f5d90a',
  salmon: '#f08a75',
  purple: '#a78bfa',
  green: '#3fb27f',
  red: '#e0605a',
};

export const GRID = 80;
export const SVC_W = 136;
export const TOOL_W = 188;
export const DB_W = 140;
export const AGENT_W = 164;
export const TILE = 48;

export const hatch = (color: string, gap = 7) =>
  `repeating-linear-gradient(45deg, ${color} 0 1.5px, transparent 1.5px ${gap}px)`;

/** Absolutely positioned, centered on world (x, y). */
export const At = ({ x, y, children, style }: { x: number; y: number; children: ReactNode; style?: CSSProperties }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', ...style }}>{children}</div>
);

/** Diagram label: sans, light gray. */
export const Label = ({ children, color = W.text, size = 14 }: { children: ReactNode; color?: string; size?: number }) => (
  <span style={{ fontFamily: INTER, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</span>
);

export const Mono = ({ children, color = W.text, size = 12 }: { children: ReactNode; color?: string; size?: number }) => (
  <span style={{ fontFamily: MONO, fontSize: size, color, whiteSpace: 'nowrap' }}>{children}</span>
);

/** A node: dark filled tile with its icon and label inside, no border. */
export function Tile({
  size = TILE,
  w,
  children,
  label,
  labelColor,
  bg = W.tile,
  style,
  dashed,
  dashColor = W.faint,
}: {
  size?: number;
  w?: number;
  children?: ReactNode;
  label?: ReactNode;
  labelColor?: string;
  bg?: string;
  style?: CSSProperties;
  dashed?: boolean;
  dashColor?: string;
}) {
  return (
    <div
      style={{
        width: w ?? size,
        height: size,
        boxSizing: 'border-box',
        background: dashed ? 'transparent' : bg,
        border: dashed ? `1px dashed ${dashColor}` : undefined,
        display: 'flex',
        alignItems: 'center',
        justifyContent: label ? 'flex-start' : 'center',
        gap: 10,
        padding: label ? `0 ${size > TILE ? 12 : 14}px` : 0,
        ...style,
      }}
    >
      {children && <span style={{ display: 'grid', placeItems: 'center', flex: 'none', opacity: dashed ? 0.35 : 1 }}>{children}</span>}
      {label && (typeof label === 'string' ? <Label color={labelColor}>{label}</Label> : label)}
    </div>
  );
}

/**
 * White spinner disc: an agent at work. Same proportions as the landing hero's agent node
 * (lmnr-private landing/hero/grid-loop/agent-node.tsx): a 24px mark in a 32px disc, the
 * near-closed ring from assets/landing/hero/agent-mark.svg.
 */
export const Disc = ({ t, r = 20, speed = 300 }: { t: number; r?: number; speed?: number }) => (
  <div style={{ width: r * 2, height: r * 2, borderRadius: r, background: '#f0f0f0', display: 'grid', placeItems: 'center' }}>
    <svg width={r * 1.5} height={r * 1.5} viewBox="0 0 30 30" style={{ transform: `rotate(${t * speed}deg)`, overflow: 'visible' }}>
      <path
        d="M29 15C29 7.26801 22.732 1 15 1C7.26801 1 1 7.26801 1 15C1 22.732 7.26801 29 15 29C16.8144 29 18.5482 28.6549 20.1392 28.0266"
        fill="none"
        stroke="#161617"
        strokeWidth={2}
      />
    </svg>
  </div>
);

/** Bare gray arc spinner (Laminar Agent's "working" mark, same as the app's Loader2). */
export const Arc = ({ t, size = 40, color = '#9a9a9a', speed = 300 }: { t: number; size?: number; color?: string; speed?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `rotate(${t * speed}deg)` }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
  </svg>
);

export const SERVICES = [
  { name: 'Slack', color: W.purple, icon: MessageSquare },
  { name: 'Linear', color: W.blue, icon: Linear },
  { name: 'GitHub', color: '#d0d0d0', icon: Github },
  { name: 'Gmail', color: W.salmon, icon: Mail },
] as const;

export function Service({ i, mode = 'real' }: { i: number; mode?: 'real' | 'twin' | 'empty' }) {
  const s = SERVICES[i];
  const Icon = s.icon;
  if (mode === 'empty') return <Tile w={SVC_W} dashed label={s.name} labelColor={W.faint} />;
  const twin = mode === 'twin';
  return (
    <Tile
      w={SVC_W}
      label={s.name}
      bg={W.tile}
      // real service: solid accent edge; its twin: dotted. Both at ~30% so the tile stays quiet
      style={{ border: `1px ${twin ? 'dotted' : 'solid'} ${s.color}4d` }}
    >
      <Icon size={20} color={s.color} strokeWidth={1.8} />
    </Tile>
  );
}

export const TOOLS = [
  { name: 'lookup_order', reply: '{status:"shipped"}' },
  { name: 'issue_refund', reply: '{ok:true}' },
  { name: 'search_inventory', reply: '{qty:4}' },
];

export const Hex = ({ color, size = 20 }: { color: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 2.5 L20.5 7.25 L20.5 16.75 L12 21.5 L3.5 16.75 L3.5 7.25 Z" fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    <circle cx={12} cy={12} r={3} fill="none" stroke={color} strokeWidth={1.8} />
  </svg>
);

export function Tool({ i, empty = false }: { i: number; empty?: boolean }) {
  if (empty) return <Tile w={TOOL_W} dashed label={TOOLS[i].name} labelColor={W.faint} />;
  return (
    <Tile w={TOOL_W} label={TOOLS[i].name}>
      <Hex color={W.yellow} />
    </Tile>
  );
}

/** A captured tool response: a single data cell. */
export const Reply = ({ text, learned = true, flash = 0 }: { text: string; learned?: boolean; flash?: number }) => (
  <div
    style={{
      height: 28,
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      padding: '0 9px',
      background: learned ? W.cell : 'transparent',
      outline: flash ? `1px solid ${W.yellow}` : undefined,
    }}
  >
    <Mono color={flash ? W.yellow : W.text}>{text}</Mono>
  </div>
);

export const DBS = [
  { name: 'Postgres', color: W.blue },
  { name: 'ClickHouse', color: W.yellow },
];

/** Database tile: a small cylinder whose level `fill` rises in the database's color. */
export function Database({ i, fill = 1, empty = false }: { i: number; fill?: number; empty?: boolean }) {
  const { name, color } = DBS[i];
  if (empty) return <Tile w={DB_W} dashed label={name} labelColor={W.faint} />;
  const w = 24;
  const h = 26;
  const ry = 4;
  const level = h - 2 * ry;
  const top = ry + level * (1 - fill);
  return (
    <Tile w={DB_W} label={name}>
      <svg width={w + 2} height={h + 2} viewBox={`-1 -1 ${w + 2} ${h + 2}`}>
        <path d={`M0 ${ry} V ${h - ry} A ${w / 2} ${ry} 0 0 0 ${w} ${h - ry} V ${ry}`} fill="none" stroke="#8a8a8a" strokeWidth={1.4} />
        {fill > 0 && <path d={`M0 ${top} V ${h - ry} A ${w / 2} ${ry} 0 0 0 ${w} ${h - ry} V ${top} A ${w / 2} ${ry} 0 0 1 0 ${top}`} fill={color} />}
        <ellipse cx={w / 2} cy={ry} rx={w / 2} ry={ry} fill={W.tile} stroke="#8a8a8a" strokeWidth={1.4} />
      </svg>
    </Tile>
  );
}

/** Data grid: a labeled table of cells, the Laminar way of drawing a set of records. */
export function DataGrid({
  label,
  cols,
  cells,
  cell = 40,
  labelCols = 2,
}: {
  label: string;
  cols: number;
  cells: (ReactNode | null)[];
  cell?: number;
  labelCols?: number;
}) {
  const slots: ReactNode[] = [];
  const rows = Math.ceil((cells.length + labelCols) / cols);
  for (let k = 0; k < rows * cols; k++) {
    if (k === 0) {
      slots.push(
        <div key="label" style={{ gridColumn: `span ${labelCols}`, background: W.cell, padding: '7px 8px', boxSizing: 'border-box' }}>
          <Label size={13}>{label}</Label>
        </div>,
      );
      k += labelCols - 1;
      continue;
    }
    const i = k - labelCols;
    slots.push(
      <div key={k} style={{ background: W.cell, display: 'grid', placeItems: 'center' }}>
        {i < cells.length ? cells[i] : null}
      </div>,
    );
  }
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, ${cell}px)`,
        gridAutoRows: cell,
        gap: 1,
        background: W.cellGap,
      }}
    >
      {slots}
    </div>
  );
}

export const CaseMark = ({ state, o = 1 }: { state: 'pending' | 'pass' | 'fail'; o?: number }) =>
  state === 'pending' ? (
    <span style={{ width: 4, height: 4, borderRadius: 2, background: '#5a5a5a', opacity: o }} />
  ) : (
    <svg width={14} height={14} viewBox="0 0 24 24" style={{ opacity: o }} fill="none" stroke={state === 'pass' ? W.green : W.red} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
      {state === 'pass' ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
    </svg>
  );

// ── Wires: thin, orthogonal, rounded corners; data travels as short dashes ──
export type Pt = { x: number; y: number };

export function roundedPath(pts: Pt[], r = 16) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const c = pts[i + 1];
    const l1 = Math.hypot(b.x - a.x, b.y - a.y);
    const l2 = Math.hypot(c.x - b.x, c.y - b.y);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const p1 = { x: b.x - ((b.x - a.x) / l1) * rr, y: b.y - ((b.y - a.y) / l1) * rr };
    const p2 = { x: b.x + ((c.x - b.x) / l2) * rr, y: b.y + ((c.y - b.y) / l2) * rr };
    d += ` L ${p1.x} ${p1.y} Q ${b.x} ${b.y} ${p2.x} ${p2.y}`;
  }
  const z = pts[pts.length - 1];
  return `${d} L ${z.x} ${z.y}`;
}

/** Point and heading at fraction p (0–1) of a polyline's length. */
export function along(pts: Pt[], p: number): Pt & { horiz: boolean } {
  const seg = pts.slice(1).map((b, i) => Math.hypot(b.x - pts[i].x, b.y - pts[i].y));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, p)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const f = seg[i] ? d / seg[i] : 0;
      const a = pts[i];
      const b = pts[i + 1];
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, horiz: Math.abs(b.x - a.x) > Math.abs(b.y - a.y) };
    }
    d -= seg[i];
  }
  const z = pts[pts.length - 1];
  return { ...z, horiz: true };
}

/** A short dash riding the wire. */
export const Dash = ({ pos, color = W.packet, opacity = 1, len = 14 }: { pos: Pt & { horiz: boolean }; color?: string; opacity?: number; len?: number }) =>
  pos.horiz ? (
    <rect x={pos.x - len / 2} y={pos.y - 1.5} width={len} height={3} rx={1.5} fill={color} opacity={opacity} />
  ) : (
    <rect x={pos.x - 1.5} y={pos.y - len / 2} width={3} height={len} rx={1.5} fill={color} opacity={opacity} />
  );

/** A wire, plus dashes running along it (out and back) once `live`. */
export function Wire({
  pts,
  t,
  live,
  period = 1.8,
  dashed = false,
  color = W.packet,
  draw = 1,
}: {
  pts: Pt[];
  t: number;
  live?: number;
  period?: number;
  dashed?: boolean;
  color?: string;
  draw?: number;
}) {
  const packets =
    live !== undefined && t >= live
      ? [0, 0.5].map((k) => {
          const ph = (((t - live) / period + k) % 1 + 1) % 1;
          const back = Math.floor((t - live) / period + k) % 2 === 1;
          const pos = along(pts, back ? 1 - ph : ph);
          return <Dash key={k} pos={pos} color={color} opacity={Math.min(1, Math.sin(ph * Math.PI) * 3)} />;
        })
      : null;
  return (
    <g>
      <path
        d={roundedPath(pts)}
        fill="none"
        stroke={dashed ? W.wireDim : W.wire}
        strokeWidth={1.25}
        pathLength={draw < 1 ? 1 : undefined}
        strokeDasharray={draw < 1 ? `${draw} 1` : dashed ? '5 5' : undefined}
      />
      {packets}
    </g>
  );
}

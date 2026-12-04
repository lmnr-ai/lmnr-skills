import type { CSSProperties, ReactNode } from 'react';
import { INTER, MONO } from '../fonts';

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

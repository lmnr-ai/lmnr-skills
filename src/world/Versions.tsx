import { GitCommitHorizontal, SquarePlus } from 'lucide-react';
import { CHART, NEW_TOOL, RELEASES, vColor, VERSIONS } from '../data';
import { INTER, MONO } from '../fonts';
import { ease, prog } from '../lib/anim';
import { MORPH, T } from '../timeline';
import type { Rect } from './Agents';
import { along, Dash, roundedPath, W, type Pt } from './parts';
import { STYLE } from './style';

/**
 * Scene C: the versions on a rail, v1 → v2 (a prompt line added) → v3 (a tool added); then the releases
 * that shipped them, with traces flowing from each release into its version. Two releases share v2.
 */

const X0 = [220.5, 800.5, 1380.5];
export const BOX = (n: number): Rect => ({ x0: X0[n - 1], y0: 300.5, x1: X0[n - 1] + 320, y1: 500.5 });
const cx = (n: number) => X0[n - 1] + 160;
const RAIL_Y = 400.5;
const CHIP_Y = 140.5;
const CHIP_X = [380.5, 860.5, 1060.5, 1540.5]; // centres, one per release
export const SCENE_C_C = { x: 960.5, y: 380.5 };

const ver = (n: number) => VERSIONS.find((v) => v.n === n)!;
const appearAt = (n: number) => (n === 1 ? T.toV1 + MORPH : n === 2 ? T.v2In : T.v3In);

/** Laminar's tool glyph (the bolt hexagon from the span tree), in grey. */
export const ToolIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none">
    <path
      d="M10.5 8V4C10.5 3.82 10.45 3.65 10.37 3.5C10.28 3.35 10.15 3.22 10 3.14L6.5 1.14C6.35 1.05 6.18 1 6 1C5.82 1 5.65 1.05 5.5 1.14L2 3.14C1.85 3.22 1.72 3.35 1.63 3.5C1.55 3.65 1.5 3.82 1.5 4V8C1.5 8.18 1.55 8.35 1.63 8.5C1.72 8.65 1.85 8.78 2 8.87L5.5 10.87C5.65 10.95 5.82 11 6 11C6.18 11 6.35 10.95 6.5 10.87L10 8.87C10.15 8.78 10.28 8.65 10.37 8.5C10.45 8.35 10.5 8.18 10.5 8ZM8 6C8 7.1 7.1 8 6 8C4.9 8 4 7.1 4 6C4 4.9 4.9 4 6 4C7.1 4 8 4.9 8 6Z"
      stroke="#9d9d9d"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Traces per version, from the chart the app shows. */
const TOTALS = [0, 1, 2].map((k) => CHART.reduce((s, c) => s + c[k], 0));

/** A version: its pill, then the prompt's lines as bars and the tools as cells; what's new is green. */
export function VersionBox({ n, t, rect, content = 1 }: { n: number; t: number; rect: Rect; content?: number }) {
  const v = ver(n);
  const prev = n > 1 ? ver(n - 1) : undefined;
  const flash = prog(t, appearAt(n) + 0.3, 0.5, ease.out);
  return (
    <div style={{ position: 'absolute', left: rect.x0, top: rect.y0, width: rect.x1 - rect.x0, height: rect.y1 - rect.y0, background: STYLE.box.fill, overflow: 'hidden' }}>
      <div style={{ opacity: content }}>
        <div style={{ height: 40, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', background: '#212121' }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: vColor(n) }} />
          <span style={{ fontFamily: INTER, fontSize: 21, fontWeight: 500, color: '#fff' }}>v{n}</span>
          <span style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 16, color: W.dim }}>
            {v.prompt.length} lines · {v.tools.length} tools
          </span>
        </div>
        <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {v.prompt.map((line) => {
            const added = prev && !prev.prompt.includes(line);
            return (
              <div
                key={line}
                style={{
                  height: 7,
                  borderRadius: 2,
                  width: Math.min(280, line.length * 4.2),
                  background: added ? `color-mix(in srgb, ${W.green} ${40 + 60 * (1 - flash)}%, #2f2f2f)` : '#353535',
                }}
              />
            );
          })}
          <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
            {v.tools.map((tool) => {
              const added = prev && !prev.tools.includes(tool);
              return (
                <div
                  key={tool}
                  style={{ width: 16, height: 16, borderRadius: 3, background: added ? `color-mix(in srgb, ${W.green} ${40 + 60 * (1 - flash)}%, #2f2f2f)` : '#353535' }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function releaseWire(k: number): Pt[] {
  const x = CHIP_X[k];
  const to = cx(RELEASES[k].v);
  return x === to
    ? [
        { x, y: CHIP_Y + 40 },
        { x, y: BOX(1).y0 },
      ]
    : [
        { x, y: CHIP_Y + 40 },
        { x, y: 240.5 },
        { x: to, y: 240.5 },
        { x: to, y: BOX(1).y0 },
      ];
}

/** Scene C. The v1 box comes from the morph (World), so `showV1` waits for it. */
export function Versions({ t, showV1 }: { t: number; showV1: boolean }) {
  const canary = prog(t, T.canary, 0.5, ease.inOut);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {/* rails */}
        {[2, 3].map((n) => {
          const d = prog(t, appearAt(n) - 0.5, 0.5, ease.inOut);
          if (d <= 0) return null;
          const pts = [
            { x: BOX(n - 1).x1, y: RAIL_Y },
            { x: BOX(n).x0, y: RAIL_Y },
          ];
          return <path key={n} d={roundedPath(pts)} fill="none" stroke={STYLE.wires.color} strokeWidth={STYLE.wires.width} pathLength={1} strokeDasharray={`${d} 1`} />;
        })}
        {/* release wires and the traces travelling down them */}
        {RELEASES.map((r, k) => {
          const d = prog(t, T.releasesIn + 0.5 + k * 0.08, 0.6, ease.inOut);
          if (d <= 0) return null;
          const pts = releaseWire(k);
          const side = k >= 2; // 7d42b10 and c81f04e run side by side
          const live = t >= T.tracesFlow ? (side ? 1 : 1 - canary) : 0;
          const period = 1.1;
          return (
            <g key={r.sha}>
              <path d={roundedPath(pts)} fill="none" stroke={STYLE.wires.color} strokeWidth={STYLE.wires.width} pathLength={1} strokeDasharray={`${d} 1`} />
              {live > 0 &&
                [0, 0.5].map((off) => {
                  const ph = (((t - T.tracesFlow) / period + off + k * 0.17) % 1 + 1) % 1;
                  const color = side ? `color-mix(in srgb, #d8d8d8 ${canary * 100}%, ${STYLE.packets.color})` : STYLE.packets.color;
                  return <Dash key={off} pos={along(pts, ph)} color={color} len={STYLE.packets.length} opacity={live * Math.min(1, Math.sin(ph * Math.PI) * 3)} />;
                })}
            </g>
          );
        })}
      </svg>

      {/* what changed, on the rail */}
      {[2, 3].map((n) => {
        const o = prog(t, appearAt(n), 0.4, ease.out);
        if (o <= 0) return null;
        const x = (BOX(n - 1).x1 + BOX(n).x0) / 2;
        return (
          <div
            key={n}
            style={{
              position: 'absolute',
              left: x,
              top: RAIL_Y - 30,
              transform: `translate(-50%, -50%) translateY(${(1 - o) * 6}px)`,
              opacity: o,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: MONO,
              fontSize: 17,
              color: W.text,
              whiteSpace: 'nowrap',
            }}
          >
            <SquarePlus size={18} color={W.green} />
            {n === 2 ? 'prompt line' : NEW_TOOL}
          </div>
        );
      })}

      {[1, 2, 3].map((n) => {
        if (n === 1 && !showV1) return null;
        const o = n === 1 ? 1 : prog(t, appearAt(n), 0.45, ease.out);
        if (o <= 0) return null;
        const r = BOX(n);
        return (
          <div key={n} style={{ opacity: o, transform: `translateX(${(1 - o) * -16}px)` }}>
            <VersionBox n={n} t={t} rect={r} content={n === 1 ? prog(t, T.toV1 + MORPH - 0.1, 0.3, ease.out) : 1} />
          </div>
        );
      })}

      {/* releases */}
      {RELEASES.map((r, k) => {
        // One by one, hard cut, as the line names them.
        if (t < T.releasesIn + k * T.listGap) return null;
        const hl = k >= 2 ? canary : 0;
        const dim = k < 2 ? canary * 0.5 : 0;
        return (
          <div
            key={r.sha}
            style={{
              position: 'absolute',
              left: CHIP_X[k] - 80,
              top: CHIP_Y,
              width: 160,
              height: 40,
              boxSizing: 'border-box',
              background: '#262626',
              border: `1px solid rgba(255,255,255,${0.25 * hl})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              opacity: 1 - dim,
            }}
          >
            <GitCommitHorizontal size={20} color="#9d9d9d" />
            <span style={{ fontFamily: MONO, fontSize: 19, color: '#e0e0e0' }}>{r.sha}</span>
          </div>
        );
      })}

      {/* traces per version, counting up as they arrive */}
      {[1, 2, 3].map((n) => {
        const o = prog(t, T.tracesFlow, 0.4, ease.out);
        if (o <= 0) return null;
        const first = [1, 0.8, 0.35][n - 1];
        const a = prog(t, T.tracesFlow, 3.4, ease.out) * first + (n > 1 ? prog(t, T.canary, 3.6, ease.out) * (1 - first) : 0);
        const count = Math.round(TOTALS[n - 1] * a);
        return (
          <div
            key={n}
            style={{
              position: 'absolute',
              left: cx(n),
              top: 540.5,
              transform: 'translate(-50%, -50%)',
              opacity: o,
              fontFamily: INTER,
              fontSize: 19,
              color: W.text,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ fontFamily: MONO, color: '#fff' }}>{count}</span> traces
          </div>
        );
      })}
    </div>
  );
}

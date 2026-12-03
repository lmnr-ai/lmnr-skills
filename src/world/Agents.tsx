import { MessageCircle } from 'lucide-react';
import { AGENTS, CALLS } from '../data';
import { INTER, MONO } from '../fonts';
import { ease, prog } from '../lib/anim';
import { T } from '../timeline';
import { STYLE } from './style';
import { along, Dash, roundedPath, W, type Pt } from './parts';

/**
 * Scene A: six LLM calls (left) wire into the two agents they belong to (right), by the opening of their
 * system prompt. Laid out on the 40 px grid: every box edge sits on 40n + 20.5, sizes are whole cells.
 */

export type Rect = { x0: number; y0: number; x1: number; y1: number };

const CALL_X0 = 220.5;
const CALL_W = 560; // 14 cells
const CALL_H = 80; // 2 cells
const callRect = (i: number): Rect => ({ x0: CALL_X0, y0: 180.5 + 120 * i, x1: CALL_X0 + CALL_W, y1: 260.5 + 120 * i });

const HEAD = 80; // agent box header, 2 cells
const ROW = 40; // one call inside an agent box
/** Agent boxes: header, one row per call, a cell of padding. */
export const AGENT_BOX: Rect[] = [
  { x0: 1180.5, y0: 180.5, x1: 1700.5, y1: 460.5 },
  { x0: 1180.5, y0: 620.5, x1: 1700.5, y1: 860.5 },
];
export const SCENE_A_C = { x: 960.5, y: 520.5 };

const STAGGER = 0.15;
const BUS_X = [980.5, 1020.5]; // each agent's wires share one vertical run

function wirePts(i: number): Pt[] {
  const r = callRect(i);
  const a = CALLS[i].agent;
  const cy = (r.y0 + r.y1) / 2;
  const ey = AGENT_BOX[a].y0 + HEAD / 2;
  return [
    { x: r.x1, y: cy },
    { x: BUS_X[a], y: cy },
    { x: BUS_X[a], y: ey },
    { x: AGENT_BOX[a].x0, y: ey },
  ];
}

/** When call i's packet reaches its agent (its row appears there). */
const arrive = (i: number) => T.wiresDraw + 0.8 + i * 0.22 + 0.55;
/** Index of call i among its agent's calls. */
const slot = (i: number) => CALLS.slice(0, i).filter((c) => c.agent === CALLS[i].agent).length;

function CallTile({ i, t, leave }: { i: number; t: number; leave: number }) {
  const c = CALLS[i];
  const r = callRect(i);
  const a = prog(t, T.callsIn + i * STAGGER, 0.4, ease.out);
  if (a <= 0) return null;
  const hl = prog(t, T.agentsBox, 0.6, ease.inOut);
  const opening = AGENTS[c.agent].opening;
  return (
    <div
      style={{
        position: 'absolute',
        left: r.x0 - leave * 160,
        top: r.y0 + (1 - a) * 10,
        width: CALL_W,
        height: CALL_H,
        display: 'flex',
        opacity: a * (1 - leave),
      }}
    >
      <div style={{ width: 80, background: '#313131', display: 'grid', placeItems: 'center' }}>
        <MessageCircle size={24} color="#9d9d9d" strokeWidth={1.6} />
      </div>
      <div style={{ flex: 1, background: '#262626', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6, padding: '0 20px' }}>
        <span style={{ fontFamily: MONO, fontSize: 16, whiteSpace: 'nowrap' }}>
          <span style={{ color: `color-mix(in srgb, #ffffff ${hl * 100}%, #9a9a9a)` }}>{opening}</span>
          <span style={{ color: W.faint }}> …</span>
        </span>
        <span style={{ fontFamily: INTER, fontSize: 14, color: W.dim }}>
          LLM call · trace {c.trace}
        </span>
      </div>
    </div>
  );
}

/** An agent: name + its prompt's opening, then one row per call that arrived. */
export function AgentBox({ a, t, rect, opacity = 1, rows = true }: { a: number; t: number; rect: Rect; opacity?: number; rows?: boolean }) {
  const agent = AGENTS[a];
  const calls = CALLS.map((c, i) => ({ ...c, i })).filter((c) => c.agent === a);
  return (
    <div
      style={{
        position: 'absolute',
        left: rect.x0,
        top: rect.y0,
        width: rect.x1 - rect.x0,
        height: rect.y1 - rect.y0,
        background: STYLE.box.fill,
        opacity,
        overflow: 'hidden',
      }}
    >
      <div style={{ height: HEAD, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6, padding: '0 24px' }}>
        <span style={{ fontFamily: INTER, fontSize: 20, fontWeight: 500, color: '#fff', whiteSpace: 'nowrap' }}>{agent.name}</span>
        <span style={{ fontFamily: MONO, fontSize: 14, color: W.dim, whiteSpace: 'nowrap' }}>{agent.opening} …</span>
      </div>
      {rows &&
        calls.map((c) => {
          const o = prog(t, arrive(c.i), 0.3, ease.out);
          return (
            <div
              key={c.i}
              style={{
                height: ROW - 1,
                marginBottom: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '0 24px',
                background: '#212121',
                opacity: o,
                transform: `translateX(${(1 - o) * -12}px)`,
              }}
            >
              <MessageCircle size={16} color="#9d9d9d" strokeWidth={1.6} />
              <span style={{ fontFamily: INTER, fontSize: 14, color: W.text }}>LLM call · trace {c.trace}</span>
              <span style={{ fontFamily: MONO, fontSize: 13, color: W.dim, marginLeft: 'auto' }}>{c.model}</span>
            </div>
          );
        })}
    </div>
  );
}

/** Scene A. `leave` (0–1) clears it: calls slide left, the summarizer slides down; the support agent stays for the morph. */
export function Agents({ t, leave, hideMain }: { t: number; leave: number; hideMain: boolean }) {
  const box = prog(t, T.agentsBox, 0.45, ease.out);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {CALLS.map((_, i) => {
          const pts = wirePts(i);
          const d = prog(t, T.wiresDraw + i * 0.08, 0.8, ease.inOut);
          if (d <= 0) return null;
          const p = prog(t, T.wiresDraw + 0.8 + i * 0.22, 0.55, ease.inOut);
          const head = along(pts, d);
          return (
            <g key={i} opacity={1 - leave}>
              <path d={roundedPath(pts)} fill="none" stroke={STYLE.wires.color} strokeWidth={STYLE.wires.width} pathLength={1} strokeDasharray={`${d} 1`} />
              {d < 1 && <circle cx={head.x} cy={head.y} r={2.5} fill="#8f8f8f" />}
              {p > 0 && p < 1 && <Dash pos={along(pts, p)} color={STYLE.packets.color} len={STYLE.packets.length} />}
            </g>
          );
        })}
      </svg>
      {CALLS.map((_, i) => (
        <CallTile key={i} i={i} t={t} leave={leave} />
      ))}
      {box > 0 && (
        <>
          {!hideMain && <AgentBox a={0} t={t} rect={{ ...AGENT_BOX[0], y0: AGENT_BOX[0].y0 + (1 - box) * 10, y1: AGENT_BOX[0].y1 + (1 - box) * 10 }} opacity={box} />}
          <AgentBox
            a={1}
            t={t}
            rect={{ ...AGENT_BOX[1], y0: AGENT_BOX[1].y0 + (1 - box) * 10 + leave * 160, y1: AGENT_BOX[1].y1 + (1 - box) * 10 + leave * 160 }}
            opacity={box * (1 - leave)}
          />
        </>
      )}
    </>
  );
}

export { slot };

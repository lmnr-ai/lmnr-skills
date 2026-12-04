/**
 * Production ⇄ sandbox parity, built from Figma "Laminar-personal" frames
 * 5241:13003 (start: only your agent in the sandbox) and 5241:12390 (end: sandbox mirrors production).
 *
 * Everything inside is in Figma units (the 1280×720 frame); the wrapper scales it ×1.5 into world space,
 * offset so the sandbox agent tile lands on world S = (1360, 480).
 */
import { getLength } from '@remotion/paths';
import type { CSSProperties, ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { INTER, MONO } from '../fonts';
import { ease, lerp, prog, rand, win } from '../lib/anim';
import { T } from '../timeline';
import { MORPH } from './Opening';
import { W } from './parts';
import { dashArray, STYLE, type Box } from './style';

export const FIG = { ox: 5.5, oy: -74.25, s: 1.5 };

// Figma tokens
const F = {
  container: '#171717', // surface-150
  tile: '#262626', // surface-300
  twin: '#373737', // surface-450, Figma 5241:13619 (twins in flight)
  replyLift: '#323232', // reply cell, lifted by the same step as the tile (#212121 + 0x11)
  replyBg: '#212121', // surface-250
  wire: '#373737',
  slot: '#2e2e2e',
  label: '#b5b5b5', // foreground-200
  replyText: '#9d9d9d', // foreground-300
  disc: '#e6e6e6', // foreground-100
  tool: '#E2A108',
};

// Column-relative layout (Figma)
const COL = { prod: { x: 177, y: 149.5 }, sb: { x: 703, y: 149.5 } };
// Blocks in each column are separated by STYLE.layout.gap (Figma: 2); sizes stretch to keep the columns' extents.
const gap = () => STYLE.layout.gap;
const SVC_W = 48;
const SVC_X0 = () => 200 - (4 * SVC_W + 3 * gap()) / 2; // row centered over the agent
const SVC = (i: number) => ({ x: SVC_X0() + i * (SVC_W + gap()), y: 0, w: SVC_W, h: 48 });
// The container wraps everything, integrations included, with the same 4px inset the columns have.
const BOX = { x: 0, y: -4, w: 400, h: 364 };
/** The sandbox container in world coords (the opening morphs into it). */
export const SB_WORLD = {
  x0: FIG.ox + (703 + 0) * FIG.s,
  y0: FIG.oy + (149.5 - 4) * FIG.s,
  x1: FIG.ox + (703 + 400) * FIG.s,
  y1: FIG.oy + (149.5 - 4 + 364) * FIG.s,
};
const COL_Y0 = 84;
const COL_H = 272; // inner height of the DB and tool columns
const DBT = (i: number) => {
  const h = (COL_H - gap()) / 2;
  return { x: 4, y: COL_Y0 + i * (h + gap()), w: 120, h };
};
// Raised from Figma's y 184 so it sits nearer the middle of the taller container; the wires' agent ends follow.
const AGENT_LIFT = 30;
const AGT = { x: 164, y: 184 - AGENT_LIFT, w: 72, h: 72 };
const rowH = () => (COL_H - 5 * gap()) / 6;
const TOOLR = (i: number) => ({ x: 276, y: COL_Y0 + i * (rowH() + gap()), w: 120, h: rowH() });

const TOOL_NAMES = ['lookup_order', 'issue_refund', 'get_profile', 'edit_profile', 'get_inventory', 'search_orders'];
// Learned responses (Figma used one placeholder for all six).
const REPLIES = [
  '{id: 4821, status: "shipped"}',
  '{refunded: 49.00, ok: true}',
  '{name: "Dana R.", tier: "pro"}',
  '{updated: ["email"]}',
  '{sku: "TS-204", qty: 12}',
  '[{id: 4821}, {id: 4790}]',
];

/**
 * Wires, rebuilt from Figma "Group 239": each is a polyline (block → lead → diagonal → run → agent) with
 * circular rounded corners, using the bend points and radii measured from the Figma paths. At gap 2 this
 * reproduces Figma to ~0.03px. The block end moves with the block (centered on it); the agent end and bend
 * points near the agent stay put, so changing the gap only re-angles the diagonal.
 */
type P2 = [number, number];
function cornerPath(pts: P2[], radii: number[]) {
  const f = (n: number) => +n.toFixed(4);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let k = 1; k < pts.length - 1; k++) {
    const [A, B, C] = [pts[k - 1], pts[k], pts[k + 1]];
    const lu = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const lv = Math.hypot(C[0] - B[0], C[1] - B[1]);
    const u: P2 = [(B[0] - A[0]) / lu, (B[1] - A[1]) / lu];
    const v: P2 = [(C[0] - B[0]) / lv, (C[1] - B[1]) / lv];
    const th = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])));
    if (th < 1e-4) {
      d += `L${f(B[0])} ${f(B[1])}`;
      continue;
    }
    const cut = Math.min(radii[k - 1] * Math.tan(th / 2), k === 1 ? lu : lu / 2, k === pts.length - 2 ? lv : lv / 2);
    const r = cut / Math.tan(th / 2);
    const h = (4 / 3) * Math.tan(th / 4) * r; // circular-arc handle length
    const p0: P2 = [B[0] - u[0] * cut, B[1] - u[1] * cut];
    const p3: P2 = [B[0] + v[0] * cut, B[1] + v[1] * cut];
    d += `L${f(p0[0])} ${f(p0[1])}C${f(p0[0] + u[0] * h)} ${f(p0[1] + u[1] * h)} ${f(p3[0] - v[0] * h)} ${f(p3[1] - v[1] * h)} ${f(p3[0])} ${f(p3[1])}`;
  }
  const z = pts[pts.length - 1];
  return d + `L${f(z[0])} ${f(z[1])}`;
}
// Figma group origin in column coordinates.
const G = { x: 124, y: 48 };
const W_SVC = { v1: 9.042, v2: [28.791, 23.217, 23.217, 28.791], ex: [70, 74, 78, 82], r: [8, 8] };
const W_TOOL = {
  lead: [7.659, 5, 5.658, 5.658, 5, 7.659],
  v2x: [133, 136, 139.17, 139.17, 136, 133],
  ey: [163, 166, 169, 172, 175, 178],
  r: [[8, 4], [6, 6], [8, 8], [8, 8], [6, 6], [8, 4]],
};
const W_DB = { lead: 5, v2x: 16, ey: [168, 172], r: [6, 6] };

const wiresSvc = () =>
  [0, 1, 2, 3].map((i) => {
    const r = SVC(i);
    const sx = r.x + r.w / 2;
    const ex = G.x + W_SVC.ex[i];
    return cornerPath([[sx, r.y + r.h], [sx, G.y + W_SVC.v1], [ex, G.y + W_SVC.v2[i]], [ex, AGT.y]], W_SVC.r);
  });
const wiresTool = () =>
  TOOL_NAMES.map((_, i) => {
    const r = TOOLR(i);
    const sy = r.y + r.h / 2;
    const ey = G.y + W_TOOL.ey[i] - AGENT_LIFT;
    return cornerPath([[r.x, sy], [r.x - W_TOOL.lead[i], sy], [G.x + W_TOOL.v2x[i], ey], [AGT.x + AGT.w, ey]], W_TOOL.r[i]);
  });
const wiresDb = () =>
  [0, 1].map((i) => {
    const r = DBT(i);
    const sx = r.x + r.w;
    const sy = r.y + r.h / 2;
    const ey = G.y + W_DB.ey[i] - AGENT_LIFT;
    return cornerPath([[sx, sy], [sx + W_DB.lead, sy], [G.x + W_DB.v2x, ey], [AGT.x, ey]], W_DB.r);
  });

const LEN = new Map<string, number>();
const len = (d: string) => {
  let l = LEN.get(d);
  if (l === undefined) LEN.set(d, (l = getLength(d)));
  return l;
};

// ── Beats ───────────────────────────────────────────────────────────────
// 1. Databases: seed data slides into each slot, then the database slides in on top.
const seedIn = (i: number) => T.dbIn + 0.3 + i * 0.25;
const dbArrive = (i: number) => T.seedPour + 1.3 + i * 0.25;
const twinStart = (i: number) => T.twinsMove + i * 0.22;
const learnStart = (i: number) => T.toolsLearn + i * 0.16;
const nameIn = learnStart; // label chunk slides into the slot
const replyFly = (i: number) => learnStart(i) + 0.3; // response leaves production
const replyLand = (i: number) => learnStart(i) + 1.2;

// ── Primitives ──────────────────────────────────────────────────────────
type Rect = { x: number; y: number; w: number; h: number };
const box = (r: Rect, style?: CSSProperties): CSSProperties => ({ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, ...style });
const center: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center' };

/** Dashed placeholder for a slot the sandbox hasn't filled yet. */
const Slot = ({ r, o = 1 }: { r: Rect; o?: number }) => {
  const st = STYLE.slots;
  if (st.border === 'none') return null;
  const h = st.width / 2;
  return (
    <svg style={box(r, { overflow: 'visible', opacity: o })} width={r.w} height={r.h}>
      <rect x={h} y={h} width={r.w - st.width} height={r.h - st.width} fill="none" stroke={st.color} strokeWidth={st.width} strokeDasharray={dashArray(st.border, st.dash, st.gap)} />
    </svg>
  );
};

/** A column's container: fill plus an optional solid or dashed border. */
const Container = ({ st, o }: { st: Box; o: number }) => {
  const h = st.borderWidth / 2;
  return (
    <div style={box(BOX, { background: st.fill, opacity: o })}>
      {st.border !== 'none' && (
        <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width={BOX.w} height={BOX.h}>
          <rect x={h} y={h} width={BOX.w - st.borderWidth} height={BOX.h - st.borderWidth} fill="none" stroke={st.borderColor} strokeWidth={st.borderWidth} strokeDasharray={dashArray(st.border, st.dash, st.gap)} />
        </svg>
      )}
    </div>
  );
};

function ServiceIcon({ i }: { i: number }) {
  if (i === 0)
    return (
      <div style={{ position: 'relative', width: 24, height: 24, opacity: 0.8, overflow: 'hidden' }}>
        {(
          [
            ['52.69% 52.69% 0 0', 'slack-1'],
            ['0 52.69% 52.69% 0', 'slack-2'],
            ['0 0 52.69% 52.69%', 'slack-3'],
            ['52.69% 0 0 52.69%', 'slack-4'],
          ] as const
        ).map(([inset, f]) => (
          <div key={f} style={{ position: 'absolute', inset }}>
            <Img src={staticFile(`figma/${f}.svg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
          </div>
        ))}
      </div>
    );
  if (i === 1) return <Img src={staticFile('figma/linear.svg')} style={{ width: 24, height: 24, display: 'block' }} />;
  if (i === 2) return <Img src={staticFile('figma/github.svg')} style={{ width: 24, height: 24, display: 'block' }} />;
  return <Img src={staticFile('figma/gmail.svg')} style={{ width: 24, height: 18, display: 'block' }} />;
}

const ServiceTile = ({ i, style }: { i: number; style?: CSSProperties }) => (
  <div style={{ ...box({ ...SVC(i), x: 0, y: 0 }), position: 'relative', background: F.tile, ...center, ...style }}>
    <ServiceIcon i={i} />
  </div>
);

function DbIcon({ i }: { i: number }) {
  if (i === 0)
    return (
      <div style={{ position: 'relative', width: 30, height: 31, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: '4.06% 4.25% 4.02% 4.36%' }}>
          <div style={{ position: 'absolute', inset: '-1.32% -1.37%' }}>
            <Img src={staticFile('figma/postgres.svg')} style={{ width: '100%', height: '100%', display: 'block' }} />
          </div>
        </div>
      </div>
    );
  return <Img src={staticFile('figma/clickhouse.svg')} style={{ width: 32, height: 32, display: 'block' }} />;
}

/**
 * Seed data, Figma 5241:13234 / 5241:13618: an unfilled box (1px surface-300 outline) that fills with
 * a 6×6 grid of 20px cells, bottom-aligned. Each cell is a dot or a ring (random placement) and appears
 * in place on its own, bottom row first.
 */
const SEED_DOT = ['#a9c8ff', '#fffaa1']; // Postgres, ClickHouse
const SEED_RINGS = 0.28; // share of cells drawn as rings
const CELL = 20;
/** Each seed box stops 3–7 cells short of full: filling bottom → top, left → right, so only the top is ragged. */
const SEED_COUNT = [0, 1].map((i) => 36 - (3 + Math.floor(rand(i * 31 + 7) * 5)));
const fillIndex = (k: number) => (5 - Math.floor(k / 6)) * 6 + (k % 6);
const cellDrop = (i: number, k: number) => {
  return seedIn(i) + 0.3 + fillIndex(k) * 0.045; // bottom row first, left → right
};
function SeedGrid({ i, t }: { i: number; t: number }) {
  const c = SEED_DOT[i];
  const H = DBT(i).h;
  return (
    <div style={{ position: 'relative', width: 120, height: H, overflow: 'hidden' }}>
      {Array.from({ length: 36 }, (_, k) => {
        if (fillIndex(k) >= SEED_COUNT[i] || t < cellDrop(i, k)) return null;
        const top = H - (6 - Math.floor(k / 6)) * CELL;
        return (
          <div key={k} style={{ position: 'absolute', left: (k % 6) * CELL, top, width: CELL, height: CELL, background: '#2c2c2c', ...center }}>
            {rand(i * 97 + k * 13 + 5) < SEED_RINGS ? (
              <div style={{ width: 6, height: 6, borderRadius: 500, border: `1px solid ${c}`, boxSizing: 'border-box' }} />
            ) : (
              <div style={{ width: 3, height: 3, borderRadius: 500, background: c }} />
            )}
          </div>
        );
      })}
      <div style={{ position: 'absolute', inset: 0, border: `1px solid ${F.tile}`, pointerEvents: 'none' }} />
    </div>
  );
}

/**
 * A sandbox database slot as a 135px window over a stack [database tile; seed box]. The empty seed box
 * appears and fills cell by cell, then the stack slides down, revealing the database tile.
 */
function DbSlot({ i, t }: { i: number; t: number }) {
  const o = prog(t, seedIn(i), 0.3);
  if (o <= 0) return null;
  const l = prog(t, dbArrive(i), 0.6, ease.inOut);
  const r = DBT(i);
  return (
    <div style={{ ...box(r), overflow: 'hidden', opacity: o }}>
      <div style={{ position: 'absolute', left: 0, top: (l - 1) * r.h, width: r.w }}>
        <div style={{ height: r.h, background: F.tile, ...center }}>
          <DbIcon i={i} />
        </div>
        <SeedGrid i={i} t={t} />
      </div>
    </div>
  );
}

const DbTile = ({ i }: { i: number }) => (
  <div style={{ ...box(DBT(i)), background: F.tile, ...center }}>
    <DbIcon i={i} />
  </div>
);

/** The agent: white disc with the Figma spinner arc. */
const AgentTile = ({ t, style }: { t: number; style?: CSSProperties }) => (
  <div style={{ ...box(AGT), background: F.tile, ...center, ...style }}>
    <div style={{ width: 48, height: 48, borderRadius: 500, background: F.disc, ...center }}>
      <Img src={staticFile('figma/agent-spinner.svg')} style={{ width: 37.5, height: 37.5, display: 'block', transform: `rotate(${t * 300}deg)` }} />
    </div>
  </div>
);

const ToolName = ({ i, o = 1 }: { i: number; o?: number }) => (
  <div style={{ height: rowH() / 2, display: 'flex', alignItems: 'center', gap: 4, paddingLeft: 6, opacity: o }}>
    <Img src={staticFile('figma/bolt.svg')} style={{ width: 12, height: 12, display: 'block' }} />
    <span style={{ fontFamily: INTER, fontSize: 10, color: '#fff', whiteSpace: 'nowrap' }}>{TOOL_NAMES[i]}</span>
  </div>
);

/** A tool's response chunk. `lift` (0–1) bumps the background, as while it flies. */
const ReplyCell = ({ i, lift = 0, style }: { i: number; lift?: number; style?: CSSProperties }) => (
  <div style={{ height: rowH() / 2, width: 120, background: mixBg(F.replyLift, F.replyBg, lift), ...center, ...style }}>
    <span style={{ fontFamily: MONO, fontSize: 6, color: F.replyText, whiteSpace: 'nowrap', paddingLeft: 6 }}>{REPLIES[i]}</span>
  </div>
);

/** A Figma wire with dashes riding it (out and back) once `live`. */
function PathWire({ d, t, live, period: base = 1.8, draw = 1, color }: { d: string; t: number; live?: number; period?: number; draw?: number; color?: string }) {
  if (draw <= 0) return null;
  const L = len(d);
  const { count, speed } = STYLE.packets;
  const period = base / Math.max(0.05, speed);
  const packets =
    STYLE.packets.flowing && live !== undefined && t >= live
      ? Array.from({ length: Math.round(count) }, (_, n) => n / Math.max(1, Math.round(count))).map((k) => {
          const ph = ((((t - live) / period + k) % 1) + 1) % 1;
          const back = Math.floor((t - live) / period + k) % 2 === 1;
          return <Packet key={k} d={d} p={back ? 1 - ph : ph} color={color} opacity={Math.min(1, Math.sin(ph * Math.PI) * 3)} />;
        })
      : null;
  return (
    <g>
      <path d={d} fill="none" stroke={STYLE.wires.color} strokeWidth={STYLE.wires.width} strokeDasharray={draw < 1 ? `${L * draw} ${L}` : undefined} />
      {packets}
    </g>
  );
}

/** One dash at fraction `p` along a path, following its curve. */
function Packet({ d, p, color, opacity = 1 }: { d: string; p: number; color?: string; opacity?: number }) {
  const L = len(d);
  const st = STYLE.packets;
  const PK = Math.min(st.length, L);
  const start = Math.max(0, Math.min(L - PK, p * L - PK / 2));
  return (
    <path
      d={d}
      fill="none"
      stroke={color ?? st.color}
      strokeWidth={st.width}
      strokeLinecap={st.round ? 'round' : 'butt'}
      strokeDasharray={`${PK} ${L + PK}`}
      strokeDashoffset={-start}
      opacity={opacity}
    />
  );
}

const rev = (p: number) => 1 - p;
/** `a` at k=1 → `b` at k=0. */
const mixBg = (a: string, b: string, k: number) => (k <= 0 ? b : `color-mix(in srgb, ${a} ${k * 100}%, ${b})`);

// ── Columns ─────────────────────────────────────────────────────────────
/** Production slides in whole from off the left edge. */
const PROD_IN = 760;
function Production({ t, o }: { t: number; o: number }) {
  const live = T.parityIn + 1.2;
  const slide = prog(t, T.parityIn, 1.2, ease.camera);
  if (slide <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: COL.prod.x - (1 - slide) * PROD_IN, top: COL.prod.y, width: 400, height: 421, opacity: o }}>
      <Container st={STYLE.production} o={1} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={box(SVC(i))}>
          <ServiceTile i={i} />
        </div>
      ))}
      {[0, 1].map((i) => (
        <DbTile key={i} i={i} />
      ))}
      <AgentTile t={t} />
      {TOOL_NAMES.map((_, i) => (
        <div key={i} style={{ ...box(TOOLR(i)), background: F.tile }}>
          <ToolName i={i} />
          <ReplyCell i={i} />
        </div>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={400} height={421}>
        {wiresSvc().map((d, i) => <PathWire key={`s${i}`} d={d} t={t} live={live + i * 0.3} period={1.9 + i * 0.15} />)}
        {wiresTool().map((d, i) => <PathWire key={`t${i}`} d={d} t={t} />)}
        {wiresDb().map((d, i) => <PathWire key={`d${i}`} d={d} t={t} live={live + 0.1 + i * 0.4} period={1.3 + i * 0.3} />)}
      </svg>
      <ColumnLabel>Production</ColumnLabel>
    </div>
  );
}

function Sandbox({ t, dim }: { t: number; dim: number }) {
  const slotsO = prog(t, T.parityIn + 0.6, 0.6);
  const twinOn = (i: number) => t >= twinStart(i) + 1.0;
  const agentIn = prog(t, T.sandboxSplit + MORPH * 0.6, 0.45, ease.out);
  return (
    <div style={{ position: 'absolute', left: COL.sb.x, top: COL.sb.y, width: 400, height: 421 }}>
      <Container st={STYLE.sandbox} o={t >= T.sandboxSplit + MORPH ? 1 : 0} />
      <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
        {/* Empty slots, until each piece arrives */}
        {[0, 1, 2, 3].map((i) => (twinOn(i) ? null : <Slot key={`ss${i}`} r={SVC(i)} o={slotsO} />))}
        {[0, 1].map((i) => (t >= seedIn(i) + 0.3 ? null : <Slot key={`sd${i}`} r={DBT(i)} o={slotsO} />))}
        {TOOL_NAMES.map((_, i) => (t >= replyLand(i) ? null : <Slot key={`st${i}`} r={TOOLR(i)} o={slotsO} />))}

        {/* 1. Databases spin up and get seeded */}
        {[0, 1].map((i) => (
          <DbSlot key={i} i={i} t={t} />
        ))}

        {/* Twins, landed */}
        {[0, 1, 2, 3].map((i) =>
          twinOn(i) ? (
            <div key={i} style={box(SVC(i))}>
              <ServiceTile i={i} style={{ background: mixBg(F.twin, F.tile, 1 - prog(t, twinStart(i) + 1.0, 0.6)) }} />
            </div>
          ) : null,
        )}

        {/* 3. Tool rows: the label chunk slides down into its slot (like the database cards); the response flies in */}
        {TOOL_NAMES.map((_, i) => {
          const n = prog(t, nameIn(i), 0.45, ease.inOut);
          if (n <= 0) return null;
          const r = TOOLR(i);
          const lift = 1 - prog(t, replyLand(i), 0.6);
          return (
            <div key={i} style={{ ...box(r), overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, top: (n - 1) * (r.h / 2), width: r.w, background: F.tile }}>
                <ToolName i={i} />
              </div>
              {t >= replyLand(i) && (
                <div style={{ position: 'absolute', left: 0, top: r.h / 2 }}>
                  <ReplyCell i={i} lift={lift} />
                </div>
              )}
            </div>
          );
        })}

        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={400} height={421}>
          {wiresSvc().map((d, i) => (
            <PathWire key={`s${i}`} d={d} t={t} draw={prog(t, twinStart(i) + 0.9, 0.5, ease.out)} live={twinStart(i) + 1.4} period={1.9 + i * 0.15} />
          ))}
          {wiresDb().map((d, i) => (
            <PathWire key={`d${i}`} d={d} t={t} draw={prog(t, dbArrive(i) + 0.3, 0.5, ease.out)} live={dbArrive(i) + 1.0} period={1.3 + i * 0.3} />
          ))}
          {wiresTool().map((d, i) => (
            <PathWire key={`t${i}`} d={d} t={t} draw={prog(t, replyLand(i) - 0.1, 0.5, ease.out)} />
          ))}
        </svg>
      </div>
      <AgentTile t={t + 0.4} style={{ opacity: agentIn, transform: `scale(${0.9 + 0.1 * agentIn})` }} />
      {/* comes up from below, as the task's header leaves out the top */}
      <ColumnLabel rise={prog(t, T.sandboxSplit + MORPH - 0.2, 0.6, ease.out)}>Eval sandbox</ColumnLabel>
    </div>
  );
}

/** A column's label; `rise` (0–1) slides it up into place from just below, clipped. */
const ColumnLabel = ({ children, rise = 1 }: { children: ReactNode; rise?: number }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: STYLE.labels.top, overflow: 'hidden', textAlign: 'center', fontFamily: INTER, fontSize: STYLE.labels.size, fontWeight: STYLE.labels.weight, color: STYLE.labels.color, lineHeight: 1.4 }}>
    <div style={{ transform: `translateY(${(1 - rise) * 110}%)` }}>{children}</div>
  </div>
);

// ── Movers between the columns ──────────────────────────────────────────
function Movers({ t, dim }: { t: number; dim: number }) {
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
      {/* 2. Twins peel off production and land in the sandbox */}
      {[0, 1, 2, 3].map((i) => {
        const s0 = twinStart(i);
        const appear = prog(t, s0 - 0.3, 0.3);
        const p = prog(t, s0, 1.0, ease.inOut);
        if (appear <= 0 || p >= 1) return null;
        const r = SVC(i);
        return (
          <div key={i} style={{ position: 'absolute', left: lerp(COL.prod.x, COL.sb.x, p) + r.x, top: COL.prod.y + r.y - Math.sin(p * Math.PI) * 56, width: 48, height: 48, opacity: appear }}>
            <ServiceTile i={i} style={{ background: F.twin }} />
          </div>
        );
      })}
      {/* 3. Learned responses fly production → sandbox, background bumped while they fly */}
      {TOOL_NAMES.map((_, i) => {
        const p = prog(t, replyFly(i), replyLand(i) - replyFly(i), ease.inOut);
        if (p <= 0 || p >= 1) return null;
        const r = TOOLR(i);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: lerp(COL.prod.x, COL.sb.x, p) + r.x,
              top: COL.prod.y + r.y + r.h / 2 - Math.sin(p * Math.PI) * 28,
            }}
          >
            <ReplyCell i={i} lift={1} />
          </div>
        );
      })}
    </div>
  );
}

export function Parity({ t }: { t: number }) {
  if (t < T.sandboxSplit) return null;
  const evalsO = 0; // nothing dims before the pan to the PR
  const prodDim = 1 - 0.75 * evalsO;
  const sbDim = 1 - 0.8 * evalsO;
  const match = prog(t, T.parityMatch, 0.5, ease.out);
  return (
    <div style={{ position: 'absolute', left: FIG.ox, top: FIG.oy, width: 1280, height: 720, transformOrigin: '0 0', transform: `scale(${FIG.s})` }}>
      <Production t={t} o={prodDim} />
      <Sandbox t={t} dim={sbDim} />
      <Movers t={t} dim={sbDim} />
      {STYLE.labels.equals && match > 0 && (
        <div style={{ position: 'absolute', left: 640, top: COL.sb.y + AGT.y + AGT.h / 2, transform: 'translate(-50%,-50%)', opacity: match * prodDim }}>
          <span style={{ display: 'block', fontFamily: INTER, fontWeight: 300, fontSize: 44, lineHeight: 1, color: '#fff', transform: `scale(${0.6 + 0.4 * prog(t, T.parityMatch, 0.5, ease.pop)})` }}>=</span>
        </div>
      )}
    </div>
  );
}

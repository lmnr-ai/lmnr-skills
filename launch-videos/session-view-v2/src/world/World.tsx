import { Layers } from 'lucide-react';
import type { CSSProperties } from 'react';
import { FOCUS, formatGap, OTHER_TRACES, SESSION_ID, TURNS } from '../data';
import { INTER, MONO } from '../fonts';
import { countUp, ease, fitCam, lerp, prog, trackCam, type Cam, type Key } from '../lib/anim';
import { derived, T } from '../timeline';
import { colX, returnCam, ROWS, SessionPage } from '../ui/SessionPage';
import { C, SCREEN } from '../ui/theme';
import { H, INNER_W, ReplySkeleton, TurnBody, turnParts } from '../ui/Turn';
import { along, roundedPath, W, type Pt } from './parts';
import { STYLE } from './style';
import { CELL, TILE_W, tileH, TraceTile } from './TraceTile';

/**
 * The world, one coordinate space on a 40px dot grid (dots at 40n + 0.5, box edges at 40n + 20.5):
 *   A. the failed turn's trace: its spans arrive one at a time
 *   B. traces from other sessions arrive around it, each with its session id
 *   C. this session's traces line up inside the session, in time order; the others leave
 *   D. the trace moves left and fills a turn on the right: input → bubble, spans → counts, last output → reply
 * The turn card then grows into the app window, at the same size and place as the turn in the app, for the cut back.
 */
const e = (n: number) => 40 * n + 20.5; // a box edge, halfway between dots

// B: a 3 × 2 grid of traces (top-left corners), 4 cells apart; footers carry the session id
const COL_X = [e(-18), e(-5), e(8)];
const ROW_Y = [e(-6), e(2)];
const SCATTER: Pt[] = [
  { x: COL_X[1], y: ROW_Y[0] }, // turn 1
  { x: COL_X[0], y: ROW_Y[1] }, // turn 2
  { x: COL_X[2], y: ROW_Y[1] }, // turn 3, the failed one: where the world starts
];
const OTHER_AT: Pt[] = [
  { x: COL_X[0], y: ROW_Y[0] },
  { x: COL_X[2], y: ROW_Y[0] },
  { x: COL_X[1], y: ROW_Y[1] },
];
// Arrival order in B (reading order of the grid): other 0, turn 1, other 1, turn 2, other 2.
const OTHER_ORDER = [0, 2, 4];
const OWN_ORDER = [1, 3];

// C: one column inside the session box, in time order, footers collapsed; the session id sits above the box
const COLUMN: Pt[] = [
  { x: e(-5), y: e(-7) },
  { x: e(-5), y: e(-1) },
  { x: e(-5), y: e(4) },
];
const BOX = { x0: e(-6), y0: e(-8), x1: e(5), y1: e(9) };
// D: the trace on the left, the turn it becomes on the right
const FOCUS_AT: Pt = { x: e(-14), y: e(-2) };
const CARD = { x0: e(-1), y0: e(-4), x1: e(18), y1: e(3) };
const P_FOCUS = turnParts(TURNS[FOCUS]);
const CONTENT = { x: CARD.x0 + 28, y: CARD.y0 + (CARD.y1 - CARD.y0 - P_FOCUS.h) / 2 };

const GROUP = 1.2;
const MOVE = 1.1;
const GROW = 1.1;

/** The app window, placed so its failed turn sits exactly on the world's turn: the card grows into it. */
const WIN = () => {
  const x0 = CONTENT.x - colX(SCREEN.w);
  const y0 = CONTENT.y - ROWS()[FOCUS].contentTop;
  return { x0, y0, x1: x0 + SCREEN.w, y1: y0 + SCREEN.h };
};
const TURN_C = { x: CONTENT.x + INNER_W / 2, y: CONTENT.y + P_FOCUS.h / 2 };
/** The cut back: the world ends framing the turn exactly as the UI camera frames the same turn in the app. */
const endCam = () => {
  const r = returnCam();
  return { x: TURN_C.x + r.cam.x - r.turn.x, y: TURN_C.y + r.cam.y - r.turn.y, s: r.cam.s };
};

const CAMERA = derived((): Key<Cam>[] => {
  const f = SCATTER[FOCUS];
  const tile = { x: f.x + TILE_W / 2, y: f.y + tileH(TURNS[FOCUS], 0) / 2, s: 2.0 };
  const all = { x: 0.5, y: 20.5, s: 1.3 }; // the grid of traces, then the session box: one framing for both
  const pair = { x: (FOCUS_AT.x + CARD.x1) / 2, y: (CARD.y0 + CARD.y1) / 2, s: 1.6 };
  return [
    { t: T.cut, v: tile },
    { t: T.tracesIn, v: tile },
    { t: T.tracesIn + 1.2, v: all, ease: ease.camera },
    { t: T.focusTrace, v: all },
    { t: T.focusTrace + 1.3, v: pair, ease: ease.camera },
    { t: T.zoomTurn, v: pair },
    { t: T.zoomTurn + GROW, v: endCam(), ease: ease.camera },
  ];
});

export const worldCamera = (t: number): Cam => trackCam(t, CAMERA());

/** Dot grid: one dot every 40px (at 40n + 0.5). */
export function DotGrid() {
  return (
    <svg style={{ position: 'absolute', left: -2400, top: -2400 }} width={4800} height={4800}>
      <defs>
        <pattern id="dots" width={40} height={40} patternUnits="userSpaceOnUse">
          <circle cx={0.5} cy={0.5} r={1.1} fill={W.dot} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
  );
}

const mix = (a: Pt, b: Pt, p: number): Pt => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) });

/** Thin grey wire, revealed along its length with a brighter head while drawing. */
function Wire({ pts, draw, o = 1 }: { pts: Pt[]; draw: number; o?: number }) {
  if (draw <= 0) return null;
  const head = along(pts, draw);
  return (
    <g opacity={o}>
      <path d={roundedPath(pts)} fill="none" stroke={STYLE.wires.color} strokeWidth={STYLE.wires.width} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      {draw < 1 && <circle cx={head.x} cy={head.y} r={2.5} fill={STYLE.wires.head} />}
    </g>
  );
}

/** Loading skeletons where the bubble, counts and reply will go (the app's Skeleton). */
function Placeholders({ fill }: { fill: number[] }) {
  const P = P_FOCUS;
  const sk = (o: number, style: CSSProperties) => <div style={{ position: 'absolute', background: C.e1, opacity: 1 - o, ...style }} />;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: INNER_W, height: P.h }}>
      {sk(fill[0], { right: 0, top: 0, width: 430, height: H.bubble, borderRadius: '16px 16px 6px 16px' })}
      {sk(fill[1], { left: 0, top: P.worked.y + 5, width: 64, height: 14, borderRadius: 6 })}
      <div style={{ position: 'absolute', left: 0, top: P.reply.y, opacity: 1 - fill[2] }}>
        <ReplySkeleton />
      </div>
    </div>
  );
}

export function World({ t, band = 0 }: { t: number; band?: number }) {
  const cam = fitCam(worldCamera(t), band);

  // A: the spans arrive one at a time (hard cuts)
  const rows = t < T.spansIn ? 0 : countUp(t, T.spansIn + 0.1, T.rowGap, 99);
  // B: every trace shows its session id; the other traces arrive one at a time as the camera pulls back
  const ids = prog(t, T.tracesIn, 0.4, ease.out);
  const arrived = t < T.tracesIn + 0.3 ? 0 : countUp(t, T.tracesIn + 0.3, T.rowGap, 5);
  // C: this session's traces line up; the others slide away
  const group = prog(t, T.groupTraces, GROUP, ease.camera);
  const leaveOthers = prog(t, T.groupTraces, 0.8, ease.in);
  const foot = ids * (1 - prog(t, T.groupTraces + GROUP - 0.2, 0.5, ease.inOut));
  const box = prog(t, T.groupTraces + GROUP - 0.1, 0.5, ease.out);
  // D
  const leaveSession = prog(t, T.focusTrace, 0.8, ease.in);
  const move = prog(t, T.focusTrace + 0.2, MOVE, ease.camera);
  const card = prog(t, T.focusTrace + MOVE, 0.5, ease.out);
  const leaveTrace = prog(t, T.zoomTurn, 0.7, ease.in);

  // D: each step highlights its source spans, draws its wires, then fills its part of the turn
  const step = (at: number) => ({
    hi: prog(t, at, 0.3, ease.out) * (1 - prog(t, at + 1.8, 0.3)),
    wire: prog(t, at + 0.1, 0.7, ease.inOut),
    fill: prog(t, at + 0.75, 0.35, ease.out),
  });
  const sIn = step(T.mapInput);
  const sWork = step(T.mapWork);
  const sReply = step(T.mapReply);
  const stats = prog(t, T.mapReply + 1.1, 0.35, ease.out);

  const focus = TURNS[FOCUS];
  const n = focus.spans.length;
  const fAt = t < T.focusTrace ? mix(SCATTER[FOCUS], COLUMN[FOCUS], group) : mix(COLUMN[FOCUS], FOCUS_AT, move);
  const fFoot = t < T.focusTrace ? foot : 0;
  const hi = focus.spans.map((_, i) => Math.max(i === 0 ? sIn.hi : 0, sWork.hi, i === n - 1 ? sReply.hi : 0));

  // wires: from the right edge of each span row to the card's left edge, at the part they fill
  const rowY = (i: number) => FOCUS_AT.y + CELL * (i + 1.5);
  const xr = FOCUS_AT.x + TILE_W;
  const slotY = {
    bubble: CONTENT.y + H.bubble / 2,
    worked: CONTENT.y + P_FOCUS.worked.y + H.worked / 2,
    reply: CONTENT.y + P_FOCUS.reply.y + P_FOCUS.reply.h / 2,
  };
  const elbow = (y0: number, y1: number, x: number) => [{ x: xr, y: y0 }, { x, y: y0 }, { x, y: y1 }, { x: CARD.x0, y: y1 }];
  const wiresO = 1 - leaveTrace;

  // the card grows into the app window as the rest of the thread fades in around the turn
  const grow = prog(t, T.zoomTurn, GROW, ease.camera);
  const page = prog(t, T.zoomTurn + 0.4, 0.6, ease.inOut);
  const win = WIN();
  const cardR = { x0: lerp(CARD.x0, win.x0, grow), y0: lerp(CARD.y0, win.y0, grow), x1: lerp(CARD.x1, win.x1, grow), y1: lerp(CARD.y1, win.y1, grow) };

  // the idle gap between turns 2 and 3, as the thread marks it
  const gap = TURNS[FOCUS].start - TURNS[FOCUS - 1].end;

  return (
    <div style={{ position: 'absolute', inset: 0, background: W.bg, overflow: 'hidden', fontFamily: INTER }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: '0 0',
          transform: `translate(${960 - cam.x * cam.s}px, ${540 - cam.y * cam.s}px) scale(${cam.s})`,
        }}
      >
        <DotGrid />

        {/* C: the session container, its id above it */}
        {box > 0 && leaveSession < 1 && (
          <div style={{ opacity: box * (1 - leaveSession) }}>
            <div style={{ position: 'absolute', left: BOX.x0, top: BOX.y0 - CELL, height: CELL, display: 'flex', alignItems: 'center', gap: 10, fontFamily: MONO, fontSize: 16, color: STYLE.session.label }}>
              <Layers size={17} color={W.dim} /> {SESSION_ID}
            </div>
            <div style={{ position: 'absolute', left: BOX.x0, top: BOX.y0, width: BOX.x1 - BOX.x0, height: BOX.y1 - BOX.y0, background: STYLE.session.fill }}>
              <div style={{ position: 'absolute', left: 0, right: 0, top: COLUMN[2].y - BOX.y0 - CELL / 2, display: 'flex', alignItems: 'center', gap: 8, padding: '0 40px', transform: 'translateY(-50%)' }}>
                <div style={{ flex: 1, height: 1, background: STYLE.session.rule }} />
                <span style={{ fontSize: 13, color: W.dim }}>{formatGap(gap)}</span>
                <div style={{ flex: 1, height: 1, background: STYLE.session.rule }} />
              </div>
            </div>
          </div>
        )}

        {/* B: traces from other sessions, sliding away as this session groups */}
        {OTHER_TRACES.map((o, i) => {
          if (arrived <= OTHER_ORDER[i] || leaveOthers >= 1) return null;
          const at = OTHER_AT[i];
          const away = { x: Math.sign(at.x + TILE_W / 2) * 240 * leaveOthers, y: Math.sign(at.y + 80) * 120 * leaveOthers };
          return <TraceTile key={o.session} turn={o.turn} session={o.session} x={at.x + away.x} y={at.y + away.y} opacity={1 - leaveOthers} foot={foot} dimSession />;
        })}

        {/* B/C: this session's other turns */}
        {TURNS.map((turn, i) => {
          if (i === FOCUS || arrived <= OWN_ORDER[i] || leaveSession >= 1) return null;
          const p = mix(SCATTER[i], COLUMN[i], group);
          return <TraceTile key={i} turn={turn} session={SESSION_ID} x={p.x} y={p.y - leaveSession * 160} opacity={1 - leaveSession} foot={foot} />;
        })}

        {/* The failed turn's trace, start to finish */}
        {leaveTrace < 1 && <TraceTile turn={focus} session={SESSION_ID} x={fAt.x - leaveTrace * 200} y={fAt.y} rows={rows} foot={fFoot} hi={hi} opacity={1 - leaveTrace} />}

        {/* D: wires from spans to the parts of the turn they become */}
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          <Wire pts={elbow(rowY(0), slotY.bubble, xr + 80)} draw={sIn.wire} o={wiresO} />
          {focus.spans.map((_, i) => (
            <Wire key={i} pts={elbow(rowY(i), slotY.worked, xr + 120)} draw={sWork.wire} o={wiresO} />
          ))}
          <Wire pts={elbow(rowY(n - 1), slotY.reply, xr + 80)} draw={sReply.wire} o={wiresO} />
        </svg>

        {/* D: the turn the trace becomes, drawn like the app's thread; at the end its card grows into the app window */}
        {card > 0 && (
          <>
            <div
              style={{
                position: 'absolute',
                left: cardR.x0,
                top: cardR.y0,
                width: cardR.x1 - cardR.x0,
                height: cardR.y1 - cardR.y0,
                background: C.bg,
                outline: `1px solid ${C.s550}`,
                borderRadius: 10 * grow,
                opacity: card,
                transform: `translateY(${(1 - card) * 10}px)`,
                overflow: 'hidden',
              }}
            >
              {page > 0 && (
                <div style={{ position: 'absolute', left: win.x0 - cardR.x0, top: win.y0 - cardR.y0, width: SCREEN.w, height: SCREEN.h, opacity: page }}>
                  <SessionPage t={t} />
                </div>
              )}
            </div>
            <div style={{ position: 'absolute', left: CONTENT.x, top: CONTENT.y + (1 - card) * 10, opacity: card * (1 - page) }}>
              <Placeholders fill={[sIn.fill, sWork.fill, sReply.fill]} />
              <TurnBody turn={focus} reveal={{ bubble: sIn.fill, worked: sWork.fill, reply: sReply.fill, stats }} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

import { MessageCircle, User, ArrowUpRight, Clock3, Coins, CircleDollarSign } from 'lucide-react';
import { FOCUS, fmtCost, fmtTokens, formatGap, LIVE_TURN, MODEL, SESSION_ID, sessionStats, TURNS, USER_ID, type Turn } from '../data';
import { INTER } from '../fonts';
import { ease, press, prog, track, type Vec } from '../lib/anim';
import { derived, T } from '../timeline';
import { Shell } from './Shell';
import { C, MONO_UI, PANEL_W, SCREEN } from './theme';
import { COL, H, INNER_W, TurnBody, turnParts } from './Turn';

/** Header row: breadcrumbs + pills (min-h-12, border-b). */
export const HEADER_H = 49;
const THREAD_TOP = HEADER_H + 16; // virtualizer paddingStart
const MIN_GAP_S = 600; // thread/index.tsx MIN_GAP_MS

export type Row = { turn: Turn; i: number; top: number; contentTop: number; h: number; divider?: { y: number; gap: number } };

/** Thread rows in screen y before scrolling, the live turn last. */
export const ROWS = derived((): Row[] => {
  const all = [...TURNS, LIVE_TURN];
  const out: Row[] = [];
  let y = THREAD_TOP;
  all.forEach((turn, i) => {
    const gap = i === 0 ? 0 : turn.start - all[i - 1].end;
    const above = gap >= MIN_GAP_S;
    const below = i + 1 < all.length && all[i + 1].start - turn.end >= MIN_GAP_S;
    let divider: Row['divider'];
    if (above) {
      divider = { y, gap };
      y += 1;
    }
    const pt = above ? H.padDivider : H.pad;
    const pb = below ? H.padDivider : H.pad;
    const h = pt + turnParts(turn).h + pb;
    out.push({ turn, i, top: y, contentTop: y + pt, h, divider });
    y += h;
  });
  return out;
});

/** Left edge of the 704px content column inside a thread of width w. */
export const colX = (w: number) => (w - COL.w) / 2 + COL.pad;

/** Panel open (0–1): the thread narrows as the trace slides in beside it. */
export const panelOpen = (t: number) => prog(t, T.clickTrace + 0.05, 0.5, ease.inOut);
export const threadW = (t: number) => SCREEN.w - PANEL_W * panelOpen(t);

/** Thread scroll: only moves when the live turn arrives and the thread follows it. */
export const scrollY = (t: number) => {
  const rows = ROWS();
  const live = rows[rows.length - 1];
  const need = Math.max(0, live.top + live.h + 16 - SCREEN.h);
  return track(t, [
    { t: T.liveTurn, v: 0 },
    { t: T.liveTurn + 0.6, v: need, ease: ease.inOut },
  ]);
};

/** Centre of turn i's worked row, in screen coords at time t. */
export function workedCenter(i: number, t: number): Vec {
  const r = ROWS()[i];
  const P = turnParts(r.turn);
  return { x: colX(threadW(t)) - 8 + 42, y: r.contentTop + P.worked.y + H.worked / 2 - scrollY(t) };
}
/**
 * Centre of turn i's LLM-count icon (lucide MessageCircle, 14px: an empty speech bubble 10.5px across): the
 * zoom-to-blank target. From layout constants: the worked row sits at -8px with 8px padding, so the icon's
 * left edge is the column's left edge, and it is centred in the 24px row.
 */
export function llmIconCenter(i: number, t: number): Vec {
  const r = ROWS()[i];
  const P = turnParts(r.turn);
  return { x: colX(threadW(t)) + 7, y: r.contentTop + P.worked.y + H.worked / 2 - scrollY(t) };
}
/** Turn i's content box in screen coords (for camera framing). */
export function turnBox(i: number, t: number) {
  const r = ROWS()[i];
  const x0 = colX(threadW(t));
  return { x0, y0: r.contentTop - scrollY(t), x1: x0 + INNER_W, y1: r.contentTop + turnParts(r.turn).h - scrollY(t) };
}

/** UI camera for the cut back from the world: centred on the failed turn, clamped so the window still fills the frame. */
export const RETURN_S = 1.5;
export function returnCam() {
  const b = turnBox(FOCUS, T.uiReturn);
  const c = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 };
  const halfH = 540 / RETURN_S;
  return { turn: c, cam: { x: c.x, y: Math.min(c.y, SCREEN.h - halfH), s: RETURN_S } };
}

const Pill = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <span
    style={{
      height: 24,
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      padding: '0 8px',
      borderRadius: 6,
      fontSize: 12,
      fontWeight: 400,
      lineHeight: '16px',
      whiteSpace: 'nowrap',
      marginLeft: 8,
      ...style,
    }}
  >
    {children}
  </span>
);

function HeaderPills({ turns }: { turns: Turn[] }) {
  const s = sessionStats(turns);
  return (
    <>
      <Pill style={{ background: C.e1, color: C.fg2, gap: 10, fontWeight: 500 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Clock3 size={14} /> {s.dur}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Coins size={14} /> {fmtTokens(s.tokens)}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <CircleDollarSign size={14} /> {fmtCost(s.cost)}
        </span>
      </Pill>
      <Pill style={{ background: 'hsla(272, 100%, 74%, 0.15)', color: C.llmFg, fontFamily: MONO_UI }}>
        <MessageCircle size={12} /> {MODEL}
      </Pill>
      <Pill style={{ background: C.e1, color: C.fg, fontWeight: 500 }}>
        <User size={14} />
        <span style={{ marginLeft: 4 }}>{USER_ID}</span>
        <ArrowUpRight size={12} style={{ marginLeft: 4 }} />
      </Pill>
    </>
  );
}

/** Idle-gap rule between two turns; the pill lights up when a neighbour is open (or the film points at it). */
function Divider({ y, w, gap, glow }: { y: number; w: number; gap: number; glow: number }) {
  return (
    <div style={{ position: 'absolute', left: (w - COL.w) / 2 + COL.pad, top: y, width: INNER_W, height: 1, display: 'flex', alignItems: 'center', fontSize: 11, color: C.muted }}>
      <div style={{ height: 1, flex: 1, background: C.s450 }} />
      <span
        style={{
          height: 19,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          borderRadius: 999,
          border: `1px solid rgba(33,33,33,${glow})`,
          background: `rgba(23,23,23,${glow})`,
          color: glow > 0.5 ? C.fg2 : C.muted,
        }}
      >
        {formatGap(gap)}
      </span>
      <div style={{ height: 1, flex: 1, background: C.s450 }} />
    </div>
  );
}

/** The session page: header over the thread column; the trace panel (TracePanel) sits beside it. */
export function SessionPage({ t }: { t: number }) {
  const w = threadW(t);
  const open = panelOpen(t);
  const sc = scrollY(t);
  const rows = ROWS();
  const liveShown = t >= T.liveTurn;
  const turns = liveShown ? [...TURNS, LIVE_TURN] : TURNS;
  const glow = open; // TimeDivider: the pill lights up while a neighbouring turn is open
  const hoverFocus = prog(t, T.clickTrace - 0.5, 0.25, ease.out);

  return (
    <Shell
      crumbs={['sessions', SESSION_ID]}
      width={w}
      header={<HeaderPills turns={turns} />}
      headerStyle={{ height: HEADER_H - 1, borderBottom: `1px solid ${C.s450}`, paddingRight: 10 }}
    >
      <div style={{ position: 'absolute', left: 0, top: HEADER_H, width: w, bottom: 0, overflow: 'hidden', fontFamily: INTER }}>
        <div style={{ position: 'absolute', left: 0, top: -HEADER_H - sc, width: w }}>
          {rows.map((r) => {
            const live = r.turn === LIVE_TURN;
            if (live && !liveShown) return null;
            // the turns arrive one at a time, each a hard cut
            const a = live || t >= T.turnsIn + r.i * T.turnGap ? 1 : 0;
            const active = r.i === FOCUS ? open : 0;
            const reveal = live
              ? {
                  bubble: prog(t, T.liveTurn, 0.35, ease.out),
                  worked: prog(t, T.liveTurn + 0.5, 0.3, ease.out),
                  reply: prog(t, T.liveTurn + 0.5, 0.3, ease.out),
                  stats: prog(t, T.liveReply + 1.2, 0.3, ease.out),
                }
              : undefined;
            return (
              <div key={r.i}>
                {r.divider && <Divider y={r.divider.y} w={w} gap={r.divider.gap} glow={glow} />}
                <div style={{ position: 'absolute', left: 0, top: r.top, width: w, height: r.h, background: active ? `rgba(255,255,255,${0.03 * active})` : undefined, opacity: a }}>
                  <div style={{ position: 'absolute', left: colX(w), top: r.contentTop - r.top + (1 - a) * 10 }}>
                    <TurnBody
                      turn={r.turn}
                      hover={r.i === FOCUS ? hoverFocus : 0}
                      pressed={r.i === FOCUS ? press(t, T.clickTrace) : 0}
                      reveal={reveal}
                      pending={live && t < T.liveReply}
                      replyWords={live ? (t - T.liveReply) * 26 : undefined}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}

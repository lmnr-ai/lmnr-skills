import { Bolt, ChevronRight, CircleAlert, CircleDollarSign, Clock3, Coins, MessageCircle } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { counts, fmtCost, fmtTokens, type Turn as TurnData } from '../data';
import { C } from './theme';

/**
 * One trace as a chat exchange (chat-session-view/thread/turn.tsx): user bubble → worked row → reply → stats.
 * Every block has a fixed height so the camera and cursor can target it without measuring the DOM.
 */
export const COL = { w: 768, pad: 32 }; // max-w-3xl, px-8
export const INNER_W = COL.w - 2 * COL.pad;
export const H = { bubble: 40, time: 16, gap: 12, worked: 24, stats: 16, line: 24, pMargin: 6, pad: 24, padDivider: 36 };
export const BUBBLE_BLOCK = H.bubble + 4 + H.time;

export const replyHeight = (t: TurnData) => {
  const lines = t.reply.reduce((n, p) => n + p.length, 0);
  return H.pMargin * (t.reply.length + 1) + lines * H.line;
};

/** Heights of the turn's parts, top to bottom, without its top/bottom padding. */
export function turnParts(t: TurnData) {
  const bubble = { y: 0, h: BUBBLE_BLOCK };
  const worked = { y: bubble.h + H.gap, h: H.worked };
  const reply = { y: worked.y + H.worked + H.gap, h: replyHeight(t) };
  const stats = { y: reply.y + reply.h + H.gap, h: H.stats };
  return { bubble, worked, reply, stats, h: stats.y + stats.h };
}

/** **bold** segments → <strong>. */
export const Md = ({ text }: { text: string }) => (
  <>
    {text.split(/(\*\*[^*]+\*\*)/).map((s, i) =>
      s.startsWith('**') ? (
        <strong key={i} style={{ fontWeight: 600 }}>
          {s.slice(2, -2)}
        </strong>
      ) : (
        <span key={i}>{s}</span>
      ),
    )}
  </>
);

export function UserBubble({ text, time, o = 1 }: { text: string; time: string; o?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, opacity: o }}>
      <div
        style={{
          maxWidth: '80%',
          height: H.bubble,
          boxSizing: 'border-box',
          borderRadius: '16px 16px 6px 16px',
          background: C.e05,
          padding: '8px 14px',
          fontSize: 14,
          lineHeight: '24px',
          color: C.fg,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
      <span style={{ paddingRight: 4, fontSize: 11, lineHeight: `${H.time}px`, color: C.muted }}>{time}</span>
    </div>
  );
}

const Count = ({ icon, n, color }: { icon: ReactNode; n: number; color?: string }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color }}>
    {icon}
    {n}
  </span>
);

/** "Worked" row: LLM / tool / error counts, then the "Open trace" label that slides open on hover. */
export function WorkedRow({
  turn,
  hover = 0,
  pressed = 0,
  label = 'Open trace',
  shown = 1,
  skeleton = false,
}: {
  turn: TurnData;
  hover?: number;
  pressed?: number;
  label?: string;
  shown?: number; // 0–1: counts reveal (used by the world)
  skeleton?: boolean;
}) {
  const c = counts(turn);
  return (
    <div
      style={{
        marginLeft: -8,
        height: H.worked,
        boxSizing: 'border-box',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '4px 8px',
        borderRadius: 6,
        fontSize: 12,
        lineHeight: '16px',
        color: C.fg2,
        whiteSpace: 'nowrap',
        background: hover ? `rgba(255,255,255,${0.03 * hover})` : undefined,
        transform: `scale(${1 - 0.04 * pressed})`,
        transformOrigin: 'left center',
      }}
    >
      {skeleton ? (
        <span style={{ width: 64, height: 14, borderRadius: 6, background: C.e1 }} />
      ) : (
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: shown }}>
          <Count icon={<MessageCircle size={14} color={C.purpleIcon} />} n={c.llm} />
          {c.tool > 0 && <Count icon={<Bolt size={14} color={C.yellowIcon} />} n={c.tool} />}
          {c.errors > 0 && <Count icon={<CircleAlert size={14} />} n={c.errors} color={C.destructiveText} />}
        </span>
      )}
      <span style={{ display: 'flex', alignItems: 'center', marginLeft: -4, paddingLeft: 6 * hover }}>
        <span style={{ overflow: 'hidden', width: hover * 62, opacity: hover, paddingRight: hover * 4 }}>{label}</span>
        <ChevronRight size={14} />
      </span>
    </div>
  );
}

export function Reply({ turn, words = Infinity }: { turn: TurnData; words?: number }) {
  let budget = words;
  return (
    <div style={{ padding: `${H.pMargin}px 0`, display: 'flex', flexDirection: 'column', gap: H.pMargin, fontSize: 14, lineHeight: `${H.line}px`, color: C.fg }}>
      {turn.reply.map((p, i) => (
        <div key={i}>
          {p.map((line, j) => {
            const ws = line.split(' ');
            const n = Math.max(0, Math.min(ws.length, Math.floor(budget)));
            budget -= ws.length;
            return (
              <div key={j} style={{ height: H.line, whiteSpace: 'nowrap' }}>
                <Md text={ws.slice(0, n).join(' ')} />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export const ReplySkeleton = ({ w = INNER_W }: { w?: number }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '6px 0' }}>
    <span style={{ width: w, height: 16, borderRadius: 6, background: C.e1 }} />
    <span style={{ width: w * 0.66, height: 16, borderRadius: 6, background: C.e1 }} />
  </div>
);

/** StatsShields, as the turn renders it: no background, secondary text. */
export function Stats({ dur, tokens, cost, style }: { dur: string; tokens: number; cost: number; style?: CSSProperties }) {
  const item = (icon: ReactNode, v: string) => (
    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {icon}
      {v}
    </span>
  );
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: H.stats, fontSize: 12, lineHeight: '16px', color: C.fg2, ...style }}>
      {item(<Clock3 size={14} />, dur)}
      {item(<Coins size={14} />, fmtTokens(tokens))}
      {item(<CircleDollarSign size={14} />, fmtCost(cost))}
    </div>
  );
}

/** A whole turn's content column (704 wide), parts at turnParts() offsets. */
export function TurnBody({
  turn,
  hover = 0,
  pressed = 0,
  reveal = { bubble: 1, worked: 1, reply: 1, stats: 1 },
  replyWords,
  pending = false,
}: {
  turn: TurnData;
  hover?: number;
  pressed?: number;
  reveal?: { bubble: number; worked: number; reply: number; stats: number };
  replyWords?: number;
  pending?: boolean; // live turn still running: skeletons for counts and reply
}) {
  const P = turnParts(turn);
  const at = (y: number, o: number, children: ReactNode) => (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y + (1 - o) * 8, opacity: o }}>{children}</div>
  );
  return (
    <div style={{ position: 'relative', width: INNER_W, height: P.h }}>
      {at(P.bubble.y, reveal.bubble, <UserBubble text={turn.user} time={turn.time} />)}
      {at(P.worked.y, reveal.worked, <WorkedRow turn={turn} hover={hover} pressed={pressed} skeleton={pending} />)}
      {at(P.reply.y, reveal.reply, pending ? <ReplySkeleton /> : <Reply turn={turn} words={replyWords} />)}
      {!pending && at(P.stats.y, reveal.stats, <Stats {...turn.stats} />)}
    </div>
  );
}

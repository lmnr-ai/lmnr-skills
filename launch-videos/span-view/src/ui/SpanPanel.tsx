import { Bolt, Check, ChevronDown, ChevronRight, CircleDollarSign, Clock3, Coins, Copy, Link, MessageCircle, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { EARLIER, EARLIER_LABEL, NEW_INPUT, OUTPUT, SPAN, type Msg, type Part } from '../data';
import { INTER, MONO } from '../fonts';
import { press } from '../lib/anim';
import { T } from '../timeline';
import { SpanIcon } from './SpanIcon';
import { C, SPAN_W } from './theme';

/**
 * The reworked span view (span-view/index.tsx + span-turn/) for an LLM span: span header (span-controls.tsx), the
 * Messages / Attributes tabs, then Input (the folded "N earlier messages" context card, then this call's new messages)
 * and Output. Message cards have a role header (common.tsx RoleTab) over a body of one-line tool rows (tool-row.tsx)
 * and text. Every row has a fixed height, so the camera and cursor can target any of them by computation.
 */

// ── Fixed geometry (panel coordinates) ──────────────────────────────────
const HEAD_H = 76; // pt-2, name row (28), gap-2, pills row (24), gap-2
const TABS_H = 37; // TabsList sm (28), pb-2, border-b
export const LIST_Y = HEAD_H + TABS_H + 8; // pt-2 above the list
const LIST_PL = 8;
const LIST_PR = 23; // px-2 + the stable scrollbar gutter
const CARD_W = SPAN_W - LIST_PL - LIST_PR;
const ROLE_H = 30; // py-1 + text-sm, with its top and bottom borders
const TOOL_H = 32; // px-2.5 py-2, text-xs
const LINE = 16.8; // code editor line height (12 px mono)
const TEXT_PAD = 4; // code editor content padding, top and bottom
const CHARS = Math.floor((CARD_W - 2 - 6 - 8) / 7.2); // 12 px JetBrains Mono advance

/** Word-wrap at a fixed column, as the editor wraps text parts. */
function wrap(text: string, n = CHARS) {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && (line + ' ' + w).length > n) {
      out.push(line);
      line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) out.push(line);
  return out;
}

// ── State over time ────────────────────────────────────────────────────
export const resultOpen = (t: number) => t >= T.clickResult;
export const contextOpen = (t: number) => t >= T.clickContext;

const partH = (p: Part, open: boolean) =>
  p.kind === 'text' ? wrap(p.text).length * LINE + TEXT_PAD * 2 : TOOL_H + (open && p.kind === 'result' ? p.json.length * LINE + TEXT_PAD * 2 + 10 : 0);
const cardH = (m: Msg, open: boolean) => ROLE_H + m.parts.reduce((h, p) => h + partH(p, open), 0) + (m.parts.length - 1) + 1;

type Row = { key: string; y: number; h: number; node: ReactNode; at?: number };

/** The list rows at time t, positioned top to bottom from the list's top. */
export function rows(t: number): Row[] {
  const out: Row[] = [];
  let y = 0;
  const push = (key: string, h: number, node: ReactNode, at?: number) => {
    out.push({ key, y, h, node, at });
    y += h;
  };
  const open = contextOpen(t);
  push('in', 36, <SectionHeader title="Input" first copyMenu />);
  push('ctx', 50, <ContextCard open={open} hover={t >= T.clickContext - 0.35 && t < T.clickContext + 0.6 ? 1 : 0} pressed={press(t, T.clickContext)} />);
  if (open) {
    EARLIER.forEach((m, i) => {
      const gap = 16;
      push(`e${i}`, cardH(m, false) + gap, <Card t={t} m={m} id={`e${i}`} />, T.clickContext + 0.12 + i * T.rowGap);
    });
  }
  NEW_INPUT.forEach((m, i) => {
    const grouped = i < NEW_INPUT.length - 1;
    const isFailed = i === 0;
    push(`n${i}`, cardH(m, isFailed && resultOpen(t)) + (grouped ? 6 : 16), <Card t={t} m={m} id={`n${i}`} />);
  });
  push('out', 44, <SectionHeader title="Output" />);
  push('o', cardH(OUTPUT, false) + 16, <Card t={t} m={OUTPUT} id="o" />);
  return out;
}

/** Panel-coordinate box of a list row (for the camera and cursor). */
export function rowBox(t: number, key: string) {
  const r = rows(t).find((x) => x.key === key)!;
  return { x: LIST_PL, y: LIST_Y + r.y, w: CARD_W, h: r.h };
}
/** Centre of the context card's button. */
export const ctxButton = (t: number) => ({ x: LIST_PL + CARD_W / 2, y: rowBox(t, 'ctx').y + 17 });
/** Centre of the failed result's one-line row (first part of the first new-input card). */
export const failedRow = (t: number) => ({ x: LIST_PL + 150, y: rowBox(t, 'n0').y + ROLE_H + TOOL_H / 2 });
/** Centre of the link button in the failed result card's role header. */
export const linkButton = (t: number) => ({ x: LIST_PL + CARD_W - 8 - 10, y: rowBox(t, 'n0').y + 15 });

// ── Pieces ──────────────────────────────────────────────────────────────
const Pill = ({ children, style }: { children: ReactNode; style?: React.CSSProperties }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 4, height: 24, padding: '0 8px', borderRadius: 6, fontSize: 12, whiteSpace: 'nowrap', ...style }}>{children}</span>
);

function Header() {
  return (
    <div style={{ height: HEAD_H, boxSizing: 'border-box', padding: '8px 8px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 28 }}>
        <SpanIcon s={{ kind: 'LLM' }} size={22} icon={16} />
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0 4px', fontSize: 16, fontWeight: 500 }}>
          {SPAN.name} <ChevronDown size={14} />
        </span>
        <span style={{ marginLeft: 'auto', width: 24, height: 24, display: 'grid', placeItems: 'center', color: C.fg }}>
          <X size={16} />
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Pill style={{ background: C.llmBg, color: C.llmFg, fontFamily: MONO }}>
          <MessageCircle size={12} />
          {SPAN.model}
        </Pill>
        <Pill style={{ background: C.e1, color: C.fg2, gap: 10 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock3 size={14} />{SPAN.dur}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Coins size={14} />{SPAN.tokens}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><CircleDollarSign size={14} />{SPAN.cost}</span>
        </Pill>
        <Pill style={{ background: C.e1, color: C.fg2 }}>{SPAN.time}</Pill>
      </div>
    </div>
  );
}

function Tabs() {
  return (
    <div style={{ height: TABS_H, boxSizing: 'border-box', padding: '0 8px 8px', borderBottom: `1px solid ${C.divider}` }}>
      <div style={{ display: 'inline-flex', height: 28, boxSizing: 'border-box', padding: 3, borderRadius: 8, background: C.s450 }}>
        {['Messages', 'Attributes'].map((it, i) => (
          <div key={it} style={{ display: 'flex', alignItems: 'center', padding: '0 8px', borderRadius: 6, fontSize: 12, fontWeight: 500, color: i === 0 ? C.fg : C.fg2, background: i === 0 ? C.bg : 'transparent' }}>
            {it}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Input / Output heading with its format picker and copy (section-header.tsx). */
function SectionHeader({ title, first = false, copyMenu = false }: { title: string; first?: boolean; copyMenu?: boolean }) {
  return (
    <div style={{ padding: first ? '0 0 8px' : '8px 0 8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 4px', height: 28 }}>
        <span style={{ fontSize: 16, fontWeight: 500, color: C.fg2 }}>{title}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, height: 20, padding: '0 6px', borderRadius: 6, background: C.e1, fontSize: 12, fontWeight: 500, color: C.fg2 }}>
          LLM Messages <ChevronDown size={12} style={{ opacity: 0.6 }} />
        </span>
        <span style={{ marginLeft: 'auto', height: 28, display: 'flex', alignItems: 'center', gap: 2, padding: '0 6px', color: 'rgba(230,230,230,0.8)' }}>
          <Copy size={14} />
          {copyMenu && <ChevronDown size={12} style={{ opacity: 0.6 }} />}
        </span>
      </div>
    </div>
  );
}

/** The folded system prompt + earlier steps (context-stack.tsx). */
export function ContextCard({ open, hover = 0, pressed = 0 }: { open: boolean; hover?: number; pressed?: number }) {
  return (
    <div style={{ paddingBottom: 16 }}>
      <div
        style={{
          height: 34,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          borderRadius: 8,
          border: `1px solid ${C.divider}`,
          background: hover ? 'rgba(235,235,235,0.1)' : 'rgba(235,235,235,0.05)',
          fontSize: 14,
          color: hover ? C.fg : C.muted,
          fontFamily: INTER,
          transform: `scale(${1 - 0.03 * pressed})`,
        }}
      >
        <ChevronDown size={14} style={{ transform: open ? 'rotate(180deg)' : undefined }} />
        <span>
          {open ? 'Hide' : 'Show'} {EARLIER_LABEL}
        </span>
      </div>
    </div>
  );
}

function ToolRow({ p, open, hover }: { p: Extract<Part, { kind: 'call' | 'result' }>; open: boolean; hover: boolean }) {
  const name = p.name;
  const summary = p.kind === 'call' ? p.args : p.output;
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: TOOL_H, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', fontSize: 12, minWidth: 0, background: hover ? C.e1 : undefined }}>
        {open ? <ChevronDown size={14} color={C.muted} style={{ flex: 'none' }} /> : <ChevronRight size={14} color={C.muted} style={{ flex: 'none' }} />}
        <Bolt size={14} color={C.role.tool} style={{ flex: 'none' }} />
        <span style={{ fontWeight: 500, color: C.role.tool, flex: 'none' }}>{name}</span>
        {!open && <span style={{ fontFamily: MONO, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{summary}</span>}
      </div>
      {open && p.kind === 'result' && (
        <div style={{ padding: '0 10px 10px' }}>
          <div style={{ padding: `${TEXT_PAD}px 0 ${TEXT_PAD}px 5px`, fontFamily: MONO, fontSize: 12, lineHeight: `${LINE}px`, whiteSpace: 'pre' }}>
            {p.json.map((l, i) => (
              <div key={i}>
                <Json line={l} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** spanViewStyle: keys in the primary colour, brackets muted, values in the span text colour. */
function Json({ line }: { line: string }) {
  const m = line.match(/^(\s*)"([^"]+)"(: )(.*)$/);
  if (!m) return <span style={{ color: C.codePunct }}>{line}</span>;
  const [, ind, key, colon, rest] = m;
  const comma = rest.endsWith(',');
  return (
    <span>
      {ind}
      <span style={{ color: C.primary }}>"{key}"</span>
      <span style={{ color: C.codePunct }}>{colon}</span>
      <span style={{ color: C.code }}>{comma ? rest.slice(0, -1) : rest}</span>
      {comma && <span style={{ color: C.codePunct }}>,</span>}
    </span>
  );
}

function TextPart({ text }: { text: string }) {
  return (
    <div style={{ padding: `${TEXT_PAD}px 0 ${TEXT_PAD}px 6px`, fontFamily: MONO, fontSize: 12, lineHeight: `${LINE}px`, color: C.code, whiteSpace: 'pre' }}>
      {wrap(text).map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}

/** A message card: role header (with the copy-link button shown on hover), then its parts (MessageWrapper). */
function Card({ t, m, id }: { t: number; m: Msg; id: string }) {
  const isFailed = id === 'n0';
  const label = m.role[0].toUpperCase() + m.role.slice(1);
  // Shown while the card is hovered and for the 2 s the copied check lasts (message-link-button.tsx).
  const linkShown = isFailed && t >= T.toLink + 0.7 && t < T.clickLink + 2;
  const linked = isFailed && t >= T.clickLink;
  const hoverRow = isFailed && t >= T.clickResult - 0.45 && t < T.clickResult + 0.5;
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ height: ROLE_H, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px', border: `1px solid ${C.cardBorder}`, borderTopLeftRadius: 8, borderTopRightRadius: 8, background: C.roleHead }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: C.role[m.role] }}>{label}</span>
        {linkShown && (
          <span style={{ marginLeft: 'auto', marginRight: -2, width: 20, height: 20, borderRadius: 6, display: 'grid', placeItems: 'center', color: C.muted, background: t >= T.clickLink - 0.35 && t < T.clickLink + 0.3 ? C.e2 : undefined }}>
            {linked ? <Check size={14} /> : <Link size={14} />}
          </span>
        )}
      </div>
      <div style={{ border: `1px solid ${C.cardBorder}`, borderTop: 'none', borderBottomLeftRadius: 8, borderBottomRightRadius: 8, background: C.cardBody, overflow: 'hidden' }}>
        {m.parts.map((p, i) => (
          <div key={i} style={{ borderTop: i > 0 ? `1px solid ${C.cardBorder}` : undefined }}>
            {p.kind === 'text' ? <TextPart text={p.text} /> : <ToolRow p={p} open={isFailed && resultOpen(t)} hover={hoverRow} />}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SpanPanel({ t, x, w, h }: { t: number; x: number; w: number; h: number }) {
  const list = rows(t);
  return (
    <div style={{ position: 'absolute', left: x, top: 0, width: w, height: h, background: C.bg, borderLeft: `1px solid ${C.divider}`, fontFamily: INTER, color: C.fg, overflow: 'hidden', boxSizing: 'border-box' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: SPAN_W, height: '100%' }}>
        <Header />
        <Tabs />
        <div style={{ position: 'absolute', left: LIST_PL, top: LIST_Y, width: CARD_W, bottom: 0 }}>
          {list.map((r) => (
            <div key={r.key} style={{ position: 'absolute', left: 0, top: r.y, width: CARD_W, opacity: r.at === undefined || t >= r.at ? 1 : 0 }}>
              {r.node}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

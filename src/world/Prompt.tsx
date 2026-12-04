import { AGENT, RUN_PROMPT, TOOLS, vColor } from '../data';
import { INTER, MONO } from '../fonts';
import { ease, prog } from '../lib/anim';
import { MORPH, T } from '../timeline';
import { hatch, W } from './parts';
import { STYLE } from './style';
import type { Rect } from './Agents';
import { ToolIcon } from './Versions';

/**
 * Scene B: the support agent opens into its prompt card. Per run, the customer's name and the date change;
 * those lines drop out, and what stays (the prompt's other lines and the tools) is the version: v1.
 */

/** The card with all six prompt lines; the two varying lines collapse at T.v1Tag (two cells shorter). */
export const CARD: Rect = { x0: 300.5, y0: 180.5, x1: 1620.5, y1: 620.5 };
export const COLLAPSE = 0.6;
export const cardRect = (t: number): Rect => ({ ...CARD, y1: CARD.y1 - 80 * prog(t, T.v1Tag, COLLAPSE, ease.inOut) });

const LEFT = { x0: 340.5, x1: 1100.5 }; // 19 cells
const RIGHT = { x0: 1140.5, x1: 1580.5 }; // 11 cells
const PANEL_Y = 300.5;
const ROW = 40;

/** Which run the card is showing (the varying lines change on every one). */
export const RUN = 0.55; // seconds per run
const runAt = (t: number) => Math.min(3, Math.max(0, Math.floor((t - T.runsCycle) / RUN)));

function Line({ text, y, h, glow, mask, flash }: { text: string; y: number; h: number; glow: number; mask: number; flash: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: LEFT.x0,
        top: y,
        width: LEFT.x1 - LEFT.x0,
        height: Math.max(0, h - 1),
        overflow: 'hidden',
        background: `color-mix(in srgb, #2a2a2a ${glow * 100}%, #212121)`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        boxSizing: 'border-box',
      }}
    >
      <span
        style={{
          fontFamily: MONO,
          fontSize: 19,
          whiteSpace: 'nowrap',
          color: mask > 0 ? `color-mix(in srgb, ${W.faint} ${mask * 100}%, #c4c4c4)` : `color-mix(in srgb, #ffffff ${Math.max(glow, flash) * 100}%, #c4c4c4)`,
          textDecoration: mask > 0.5 ? 'line-through' : undefined,
        }}
      >
        {text}
      </span>
      {mask > 0 && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${mask * 100}%`, backgroundImage: hatch('rgba(255,255,255,0.06)') }} />}
    </div>
  );
}

export function Prompt({ t }: { t: number }) {
  const card = cardRect(t);
  const inP = prog(t, T.cardMorph + MORPH - 0.1, 0.3, ease.out);
  const mask = prog(t, T.varMask, 0.6, ease.inOut);
  const glow = prog(t, T.stableGlow, 0.6, ease.inOut);
  const collapse = prog(t, T.v1Tag, COLLAPSE, ease.inOut);
  const tag = prog(t, T.v1Tag + 0.3, 0.45, ease.out);
  const run = runAt(t);
  const counter = t >= T.runsCycle ? prog(t, T.runsCycle, 0.3, ease.out) * (1 - prog(t, T.varMask, 0.4)) : 0;

  let y = PANEL_Y + ROW;
  const rows = RUN_PROMPT.map((line, i) => {
    const vary = !!line.vary;
    const h = vary ? ROW * (1 - collapse) : ROW;
    const changed = vary && t >= T.runsCycle ? 1 - prog(t, T.runsCycle + run * RUN, 0.3, ease.out) : 0;
    const el = (
      <div key={i} style={{ opacity: prog(t, T.cardMorph + MORPH - 0.1 + i * 0.04, 0.3, ease.out) }}>
        <Line text={vary ? line.vary![run] : line.text!} y={y} h={h} glow={vary ? 0 : glow} mask={vary ? mask : 0} flash={run > 0 ? changed : 0} />
      </div>
    );
    y += h;
    return el;
  });

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: card.x0, top: card.y0, width: card.x1 - card.x0, height: card.y1 - card.y0, background: STYLE.box.fill }} />
      <div style={{ position: 'absolute', left: card.x0 + 40, top: card.y0, height: 80, display: 'flex', alignItems: 'center', fontFamily: INTER, fontSize: 26, fontWeight: 500, color: '#fff' }}>
        {AGENT.name}
      </div>
      {tag > 0 && (
        <div
          style={{
            position: 'absolute',
            left: card.x1 - 40 - 88,
            top: card.y0 + 20,
            height: 40,
            width: 88,
            borderRadius: 20,
            background: 'rgba(255,255,255,0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            fontFamily: INTER,
            fontSize: 22,
            fontWeight: 500,
            color: '#fff',
            opacity: tag,
            transform: `scale(${0.85 + 0.15 * tag})`,
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: 6, background: vColor(1) }} />
          v1
        </div>
      )}
      <div style={{ opacity: inP }}>
        <div style={{ position: 'absolute', left: LEFT.x0, top: PANEL_Y, height: ROW, width: LEFT.x1 - LEFT.x0, display: 'flex', alignItems: 'center', fontFamily: INTER, fontSize: 19, color: W.dim }}>
          System prompt
          <span style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 17, color: W.dim, opacity: counter }}>run {run + 1}</span>
        </div>
        <div style={{ position: 'absolute', left: RIGHT.x0, top: PANEL_Y, height: ROW, display: 'flex', alignItems: 'center', fontFamily: INTER, fontSize: 19, color: W.dim }}>Tools</div>
      </div>
      {rows}
      {TOOLS.map((name, i) => (
        <div
          key={name}
          style={{
            position: 'absolute',
            left: RIGHT.x0,
            top: PANEL_Y + ROW * (i + 1),
            width: RIGHT.x1 - RIGHT.x0,
            height: ROW - 1,
            background: `color-mix(in srgb, #2a2a2a ${glow * 100}%, #212121)`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '0 16px',
            boxSizing: 'border-box',
            opacity: prog(t, T.cardMorph + MORPH + i * 0.04, 0.3, ease.out),
          }}
        >
          <ToolIcon size={20} />
          <span style={{ fontFamily: MONO, fontSize: 19, color: `color-mix(in srgb, #ffffff ${glow * 100}%, #c4c4c4)` }}>{name}</span>
        </div>
      ))}
    </div>
  );
}

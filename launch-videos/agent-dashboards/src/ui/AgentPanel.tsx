import { ArrowRight, ArrowUp, ArrowUpRight, Bolt, Check, ChevronDown, ChevronLeft, ChevronRight, LayoutDashboard, Loader2, Maximize, Plus, X } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { CHAT_TITLE, DASHBOARD, PROMPT, REPLY_AFTER, STEPS, TYPE_CPS } from '../data';
import { prog, typed } from '../lib/anim';
import { T } from '../timeline';
import { type ClickState } from './Cursor';
import { C, L } from './theme';

const spin = (t: number): CSSProperties => ({ transform: `rotate(${(t * 360 * 1.1) % 360}deg)`, display: 'block' });

/** step-list.tsx StepLine: 13px muted, 14px icon, gap 8; collapsible rows end in a chevron. */
function StepRow({ icon, label, chevron }: { icon: ReactNode; label: string; chevron: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 20, fontSize: 13, color: C.muted }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 14, height: 14, display: 'grid', placeItems: 'center' }}>{icon}</span>
        {label}
      </span>
      {chevron && <ChevronRight size={14} />}
    </div>
  );
}

/** The agent's turn: "N steps" over the step list while it runs, folded once the reply starts. */
function Turn({ t }: { t: number }) {
  const shown = STEPS.filter((_, i) => t >= T.stepsStart + i * T.stepGap).length;
  if (shown === 0) return null;
  const open = t < T.reply;
  const done = (i: number) => (i < STEPS.length - 1 ? t >= T.stepsStart + (i + 1) * T.stepGap : t >= T.chartsIn);
  // Reply: "Added 4 charts to [Weekly costs]: …", streamed word by word.
  const words = REPLY_AFTER.split(' ');
  const nWords = Math.max(0, Math.floor((t - T.reply - 0.25) * 30));
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 20, fontSize: 13, color: C.muted }}>
        <Check size={14} />
        <span>{shown} steps</span>
        <ChevronDown size={14} style={{ transform: open ? 'rotate(180deg)' : undefined }} />
      </div>
      {open && (
        <div style={{ marginTop: 8, marginBottom: 4, marginLeft: 6, borderLeft: `1px solid ${C.s450}`, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {STEPS.slice(0, shown).map((s, i) => {
            const running = !done(i);
            if (s.kind === 'thought') {
              return <StepRow key={i} label={running ? 'thinking' : 'thought'} chevron icon={running ? <Loader2 size={14} style={spin(t)} /> : <Check size={14} />} />;
            }
            return <StepRow key={i} label={s.name} chevron icon={running ? <Loader2 size={14} style={spin(t)} /> : <Bolt size={14} />} />;
          })}
        </div>
      )}
      {t >= T.reply && (
        <div style={{ marginTop: 14, fontSize: 14, lineHeight: '22px', color: C.fg, opacity: prog(t, T.reply, 0.2) }}>
          Added 4 charts to{' '}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 4, padding: '0 4px', background: C.chip, color: C.fg2, verticalAlign: 'baseline' }}>
            <LayoutDashboard size={13} />
            {DASHBOARD}
            <ArrowUpRight size={13} color={C.muted} />
          </span>
          : {words.slice(0, nWords).join(' ')}
        </div>
      )}
    </div>
  );
}

/** components/agent/private/context-badge.tsx: where the user is, tucked behind the input's top edge. */
function ContextBadge() {
  return (
    <div style={{ position: 'relative', zIndex: 0, marginBottom: -20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, borderRadius: '12px 12px 0 0', padding: '6px 8px 26px', background: C.s300, fontSize: 12 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, borderRadius: 999, background: C.e1, border: `1px solid ${C.s450}`, padding: '2px 8px', color: C.muted, fontWeight: 500 }}>
          <LayoutDashboard size={12} />
          Dashboard
          <span style={{ color: 'rgba(230,230,230,0.9)' }}>{DASHBOARD}</span>
        </span>
      </div>
    </div>
  );
}

/** The input (agent-chat-view.tsx): rounded-xl, surface-up, the text above a round send button. */
/** Send button (default variant): primary/90, solid primary on hover, a shade darker while pressed. */
const SEND_BG: Record<ClickState, string> = { idle: 'rgba(208,117,78,0.9)', hover: '#d0754e', active: '#b8643f' };

export function Composer({
  text,
  running,
  send = 'idle',
  t,
  fill,
  border,
}: {
  text: string;
  running: boolean;
  send?: ClickState;
  t: number;
  /** Overrides for the CTA slide, where the input sits on the end-card grey. */
  fill?: string;
  border?: string;
}) {
  const caret = text.length > 0 && !running && Math.floor(t * 2) % 2 === 0;
  return (
    <div style={{ position: 'relative', zIndex: 2, borderRadius: 12, border: `1px solid ${border ?? C.s450}`, background: fill ?? (text ? C.s350 : C.s300), padding: 8 }}>
      <div style={{ padding: '2px 6px 0', fontSize: 14, lineHeight: '22.75px', minHeight: 22.75, color: text ? C.fg : 'rgba(133,133,133,0.6)' }}>
        {text || 'Ask about traces, costs, errors, evaluations, clusters...'}
        {caret && <span style={{ display: 'inline-block', width: 1.5, height: 17, background: C.fg, marginLeft: 1, verticalAlign: -3 }} />}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
        {running ? (
          <span style={{ width: 28, height: 28, borderRadius: 14, background: C.s300, border: `1px solid rgba(181,181,181,0.2)`, boxSizing: 'border-box', display: 'grid', placeItems: 'center' }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#9d9d9d' }} />
          </span>
        ) : (
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              background: SEND_BG[send],
              opacity: text ? 1 : 0.5,
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
            }}
          >
            <ArrowUp size={14} />
          </span>
        )}
      </div>
    </div>
  );
}

/** Centre of the send button in screen coordinates (input anchored to the panel's bottom). */
export const SEND = { x: 1440 - 8 - 1 - 8 - 14, y: L.card.y1 - 1 - 8 - 20 - 1 - 8 - 14 };

/** components/agent/private/agent-panel-view.tsx in the 420px column, driven by the film's beats. */
export function AgentPanel({ t, send }: { t: number; send: ClickState }) {
  const sent = t >= T.clickSend;
  const text = sent ? '' : typed(PROMPT, t, T.typeStart, TYPE_CPS);
  const running = sent && t < T.reply + 1.2;
  const icon = (n: ReactNode) => <span style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', color: C.fg }}>{n}</span>;
  return (
    <div style={{ position: 'absolute', left: L.panelX, top: L.card.y0 + 1, width: L.panelW, height: L.card.y1 - L.card.y0 - 2, borderLeft: `1px solid ${C.s450}`, boxSizing: 'border-box', background: C.bg, display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 40, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
          {icon(<ChevronLeft size={16} />)}
          <span style={{ fontSize: 14, fontWeight: 500, padding: '0 4px', opacity: prog(t, T.clickSend + 0.9, 0.3) }}>{CHAT_TITLE}</span>
        </div>
        <div style={{ display: 'flex', gap: 2 }}>
          {icon(<Plus size={16} />)}
          {icon(<Maximize size={16} />)}
          {icon(<X size={16} />)}
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        {!sent ? (
          // Empty state: the dashboard's suggestions (suggestions.ts), centred.
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 240, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {['Summarize dashboard', 'Cost by model chart', 'Tidy layout'].map((s) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 14, lineHeight: '16px', color: C.fg5 }}>
                  {s}
                  <ArrowRight size={14} strokeWidth={1} />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ padding: '12px 16px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ alignSelf: 'flex-end', maxWidth: '85%', borderRadius: 12, padding: '8px 12px', background: C.e1, fontSize: 14, lineHeight: '21px', color: C.fg }}>{PROMPT}</div>
            {t < T.stepsStart ? <StepRow label="thinking…" chevron={false} icon={<Loader2 size={14} style={spin(t)} />} /> : <Turn t={t} />}
          </div>
        )}
      </div>

      <div style={{ flexShrink: 0, padding: '0 8px 8px' }}>
        <ContextBadge />
        <Composer t={t} text={text} running={running} send={send} />
        <span style={{ display: 'block', paddingTop: 4, fontSize: 12, lineHeight: '16px', textAlign: 'center', color: 'rgba(133,133,133,0.5)' }}>Laminar agent can make mistakes</span>
      </div>
    </div>
  );
}

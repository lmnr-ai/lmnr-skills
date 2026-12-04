import { ArrowUp, Bolt, Box, Check, ChevronDown, ChevronLeft, FlaskConical, Maximize, Plus, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { AGENT_TEXT_A, AGENT_TEXT_C, CLUSTERS, PR, PROMPT, REPO, SELECTED, STEPS_A, STEPS_B, STEPS_C } from '../data';
import { ease, press, prog } from '../lib/anim';
import { T } from '../timeline';
import { LinkChip } from './Shell';
import { C, MONO_UI, PANEL_W, PANEL_X, SCREEN } from './theme';

const HEADER = 40;
const INPUT = 150;
const VIEW_H = SCREEN.h - HEADER - INPUT;
const PAD_X = 16;
const PAD_T = 12;
const STEP_H = 20;
const STEP_GAP = 8;

/** Lucide Loader2, rotated by time. */
export const Spinner = ({ t, size = 14, color = C.muted }: { t: number; size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `rotate(${t * 400}deg)` }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </svg>
);

const Code = ({ children }: { children: ReactNode }) => (
  <span style={{ background: C.s450, borderRadius: 4, padding: '1px 5px', fontFamily: MONO_UI, fontSize: 13 }}>{children}</span>
);

/** Render `code` spans in a string. */
const md = (text: string) =>
  text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith('`') ? <Code key={i}>{part.slice(1, -1)}</Code> : <span key={i}>{part}</span>));

/** StepLine from components/ui/step-list.tsx. */
const Step = ({ name, note, running, t }: { name: string; note?: string; running: boolean; t: number }) => (
  <div style={{ height: STEP_H, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: running ? C.fg : C.muted }}>
    <span style={{ width: 14, height: 14, display: 'grid', placeItems: 'center' }}>{running ? <Spinner t={t} /> : <Bolt size={14} />}</span>
    <span>{name}</span>
    {note && <span style={{ color: 'rgba(133,133,133,.7)', fontVariantNumeric: 'tabular-nums' }}>{note}</span>}
  </div>
);

const CotHeader = ({ n, open, running }: { n: number; open: boolean; running?: boolean }) => (
  <div style={{ height: 20, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: C.muted }}>
    {running ? <Spinner t={0} /> : <Check size={14} />} {n} {n === 1 ? 'step' : 'steps'}
    <ChevronDown size={14} style={{ transform: open ? 'rotate(180deg)' : undefined }} />
  </div>
);

/** Chain-of-thought body: 6px margin, left rule, 16px indent. */
const Indented = ({ children }: { children: ReactNode }) => (
  <div style={{ marginLeft: 6, borderLeft: `1px solid ${C.s450}`, paddingLeft: 16, height: '100%', boxSizing: 'border-box' }}>{children}</div>
);

const Text = ({ text, t, start, h }: { text: string; t: number; start: number; h: number }) => {
  const words = text.split(' ');
  const n = (t - start) * 34;
  return (
    <div style={{ fontSize: 14, lineHeight: 1.625, color: C.fg, height: h, overflow: 'hidden', whiteSpace: 'pre-line' }}>
      {md(words.slice(0, Math.max(0, Math.ceil(n))).join(' '))}
    </div>
  );
};

type Block = { key: string; h: number; gap: number; appear: number; node: (t: number) => ReactNode };

/** The chat as fixed-height blocks, so every position is known without measuring. */
function blocks(t: number): Block[] {
  const out: Block[] = [];
  const returned = t >= T.irisOut;
  out.push({
    key: 'prompt',
    h: 192,
    gap: 24,
    appear: T.promptIn,
    node: () => (
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ maxWidth: '80%', borderRadius: 12, padding: '8px 12px', background: C.e1, color: C.fg2, fontSize: 14, lineHeight: 1.5 }}>{PROMPT}</div>
      </div>
    ),
  });

  const stepAt = (i: number) => T.stepsStart + i * T.stepGap;
  const steps = (key: string, list: { name: string; note?: string }[], appear: (i: number) => number, running: (i: number, tt: number) => boolean) =>
    list.forEach((s, i) =>
      out.push({
        key: `${key}${i}`,
        h: STEP_H,
        gap: i === list.length - 1 ? 10 : STEP_GAP,
        appear: appear(i),
        node: (tt) => (
          <Indented>
            <Step name={s.name} note={s.note} t={tt} running={running(i, tt)} />
          </Indented>
        ),
      }),
    );

  if (!returned) {
    out.push({ key: 'cot1', h: 20, gap: 8, appear: T.stepsStart - 0.05, node: (tt) => <CotHeader n={STEPS_A.length} open running={tt < T.agentText} /> });
    steps(
      'a',
      STEPS_A,
      stepAt,
      (i, tt) => tt < (i === STEPS_A.length - 1 ? T.agentText : stepAt(i + 1)),
    );
  } else {
    out.push({ key: 'cot1', h: 20, gap: 10, appear: 0, node: () => <CotHeader n={STEPS_A.length} open={false} /> });
  }
  out.push({ key: 'textA', h: 46, gap: 10, appear: T.agentText, node: (tt) => <Text text={AGENT_TEXT_A} t={tt} start={returned ? -99 : T.agentText} h={46} /> });

  if (!returned) {
    out.push({ key: 'cot2', h: 20, gap: 8, appear: T.sandboxStep - 0.5, node: () => <CotHeader n={STEPS_B.length} open running /> });
    steps(
      'b',
      STEPS_B.map((name) => ({ name })),
      (i) => T.sandboxStep - 0.45 + i * 0.45,
      (i, tt) => i === 1 || tt < T.sandboxStep,
    );
  } else {
    const all = [...STEPS_B.map((name) => ({ name, note: '' })), ...STEPS_C];
    out.push({ key: 'cot2', h: 20, gap: 8, appear: 0, node: () => <CotHeader n={all.length} open /> });
    steps('c', all, () => 0, () => false);
    out.push({ key: 'textC', h: 46, gap: 10, appear: 0, node: () => <Text text={AGENT_TEXT_C} t={0} start={-99} h={46} /> });
    out.push({
      key: 'pr',
      h: 24,
      gap: 6,
      appear: 0,
      node: () => (
        <div style={{ fontSize: 14, lineHeight: '23px', color: C.fg }}>
          Pull request:{' '}
          <span style={{ color: C.primary, fontWeight: 500, textDecoration: 'underline', textUnderlineOffset: 3 }}>
            {REPO}#{PR.number}
          </span>
        </div>
      ),
    });
    out.push({
      key: 'evalLink',
      h: 24,
      gap: 0,
      appear: 0,
      node: (tt) => (
        <div style={{ fontSize: 14, lineHeight: '23px', color: C.fg, display: 'flex', alignItems: 'center', gap: 6 }}>
          Eval runs:
          <span style={{ transform: `scale(${1 - 0.06 * press(tt, T.clickEvalLink)})`, display: 'inline-flex' }}>
            <LinkChip icon={<FlaskConical size={14} color={C.muted} />} label="refund-verification" active={tt > T.clickEvalLink - 0.5 ? 1 : 0} />
          </span>
        </div>
      ),
    });
  }
  return out;
}

function laidOut(t: number) {
  const list = blocks(t).filter((b) => t >= b.appear);
  let y = 0;
  const placed = list.map((b) => {
    const at = y;
    y += b.h + b.gap;
    return { ...b, y: at };
  });
  return { placed, scroll: Math.max(0, y + PAD_T + 48 - VIEW_H) };
}

/** Screen position of the running sandbox step's spinner (the match-cut into the world). */
export function sandboxSpinnerPos(t: number) {
  const { placed, scroll } = laidOut(t);
  const b = placed.find((p) => p.key === 'b1');
  return { x: PANEL_X + PAD_X + 6 + 1 + 16 + 7, y: HEADER + PAD_T + (b ? b.y : 600) - scroll + STEP_H / 2 };
}

/** Screen positions of the PR link and the eval-runs chip once the agent is back. */
export function returnTargets() {
  const t = T.irisOut + 1;
  const { placed, scroll } = laidOut(t);
  const top = HEADER + PAD_T - scroll;
  const pr = placed.find((p) => p.key === 'pr')!;
  const link = placed.find((p) => p.key === 'evalLink')!;
  return {
    pr: { x: PANEL_X + PAD_X + 150, y: top + pr.y + 12 },
    link: { x: PANEL_X + PAD_X + 140, y: top + link.y + 12 },
  };
}

export function AgentPanel({ t, slide }: { t: number; slide: number }) {
  if (slide <= 0) return null;
  const { placed, scroll } = laidOut(t);
  const running = t < T.irisOut || t < T.irisOut;
  const cluster = CLUSTERS[SELECTED];
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: SCREEN.w - PANEL_W * slide,
        width: PANEL_W,
        height: SCREEN.h,
        boxSizing: 'border-box',
        background: C.bg,
        borderLeft: `1px solid ${C.s450}`,
        color: C.fg,
      }}
    >
      <div style={{ height: HEADER, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 4, padding: 8 }}>
        <span style={{ width: 24, height: 24, display: 'grid', placeItems: 'center' }}>
          <ChevronLeft size={16} />
        </span>
        <span style={{ flex: 1, fontSize: 14, fontWeight: 500, padding: '0 4px' }}>{t > T.stepsStart ? 'Fix refund lookup cluster' : 'Untitled chat'}</span>
        {[Plus, Maximize, X].map((I, i) => (
          <span key={i} style={{ width: 24, height: 24, display: 'grid', placeItems: 'center' }}>
            <I size={i === 1 ? 15 : 16} />
          </span>
        ))}
      </div>
      <div style={{ position: 'absolute', top: HEADER, left: 0, right: 0, height: VIEW_H, overflow: 'hidden' }}>
        {placed.map((b) => {
          const a = prog(t, b.appear, 0.22, ease.out);
          return (
            <div
              key={b.key}
              style={{ position: 'absolute', left: PAD_X, right: PAD_X, top: PAD_T + b.y - scroll, height: b.h, opacity: a, transform: `translateY(${(1 - a) * 5}px)` }}
            >
              {b.node(t)}
            </div>
          );
        })}
      </div>

      {/* Composer */}
      <div style={{ position: 'absolute', left: 8, right: 8, bottom: 8 }}>
        <div
          style={{
            borderRadius: '12px 12px 0 0',
            padding: '6px 8px 26px',
            marginBottom: -20,
            background: C.s300,
            fontSize: 12,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 999, background: C.e1, border: `1px solid ${C.s450}`, padding: '2px 8px', fontWeight: 500 }}>
            <Box size={12} color={cluster.color} />
            <span style={{ color: C.muted }}>Cluster</span>
            <span style={{ color: 'rgba(230,230,230,.9)' }}>{cluster.name}</span>
          </span>
        </div>
        <div style={{ position: 'relative', borderRadius: 12, border: `1px solid ${C.s450}`, background: C.s300, padding: 8, height: 84, boxSizing: 'border-box' }}>
          <div style={{ fontSize: 14, lineHeight: 1.625, padding: '0 6px', color: 'rgba(133,133,133,.6)' }}>Ask about traces, costs, errors, evaluations, clusters...</div>
          <div
            style={{
              position: 'absolute',
              right: 8,
              bottom: 8,
              width: 28,
              height: 28,
              borderRadius: 14,
              display: 'grid',
              placeItems: 'center',
              boxSizing: 'border-box',
              background: running && t > T.promptIn && t < T.irisOut ? C.s300 : 'rgba(208,117,78,0.9)',
              border: running && t > T.promptIn && t < T.irisOut ? '1px solid rgba(181,181,181,.2)' : '1px solid rgba(255,255,255,.25)',
            }}
          >
            {t > T.promptIn && t < T.irisOut ? <span style={{ width: 10, height: 10, background: C.muted, borderRadius: 2 }} /> : <ArrowUp size={14} color={C.fg} />}
          </div>
        </div>
        <div style={{ textAlign: 'center', fontSize: 12, color: 'rgba(133,133,133,.5)', paddingTop: 4 }}>Laminar agent can make mistakes</div>
      </div>
    </div>
  );
}

/** PR card used in the world chapter, in the app's dark card style. */
export const PrCard = ({ scale = 1 }: { scale?: number }) => (
  <div
    style={{
      width: 440 * scale,
      boxSizing: 'border-box',
      borderRadius: 8 * scale,
      border: `${scale}px solid ${C.s500}`,
      background: C.s300,
      padding: `${14 * scale}px ${16 * scale}px`,
      fontFamily: 'Inter, sans-serif',
      color: C.fg,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 * scale, color: C.muted, fontSize: 12 * scale }}>
      <svg width={14 * scale} height={14 * scale} viewBox="0 0 24 24" fill="none" stroke={C.success} strokeWidth={2} strokeLinecap="round">
        <circle cx="18" cy="18" r="3" />
        <circle cx="6" cy="6" r="3" />
        <path d="M13 6h3a2 2 0 0 1 2 2v7" />
        <path d="M6 9v12" />
      </svg>
      {REPO} · #{PR.number}
    </div>
    <div style={{ fontWeight: 600, fontSize: 15 * scale, marginTop: 6 * scale }}>{PR.title}</div>
    <div style={{ marginTop: 10 * scale, display: 'flex', flexDirection: 'column', gap: 4 * scale }}>
      {PR.files.map((f) => (
        <div key={f.path} style={{ display: 'flex', alignItems: 'center', fontFamily: MONO_UI, fontSize: 12 * scale, color: C.fg2 }}>
          <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6 * scale }}>
            {f.path.startsWith('evals') && <FlaskConical size={12 * scale} color={C.muted} />}
            {f.path}
          </span>
          <span style={{ color: C.success }}>+{f.add}</span>
          <span style={{ color: C.destructive, marginLeft: 8 * scale, width: 24 * scale, textAlign: 'right' }}>−{f.del}</span>
        </div>
      ))}
    </div>
  </div>
);

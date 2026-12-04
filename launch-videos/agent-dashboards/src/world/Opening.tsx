import { INTER } from '../fonts';
import { ease, lerp, prog } from '../lib/anim';
import { T } from '../timeline';

/**
 * Opening of the world (Figma 5244-14780 → 5244-14956): the eval tasks the agent wrote appear as a list,
 * one per eval file in the PR. Then one task opens up, the others leave, and it morphs into the eval sandbox
 * (World draws that morph from FOCUS_WORLD). Built in Figma units (1280×720 frame), placed at K× scale.
 */

/**
 * K = 2.5 puts every row on the 40px dot grid: rows 32 → 80 (2 cells), gaps 16 → 40 (1), the open task
 * 160 → 400 (10), width 224 → 560 (14). O puts every edge halfway between dots (dots at 40n + 0.5, edges at
 * 40n + 20.5), so each box holds whole cells, closed and open, and no corner touches a dot.
 */
export const K = 2.5;
const O = { x: 700.5 - (640 - 112) * K, y: 500.5 - 360 * K };
export const toWorld = (x: number, y: number) => ({ x: O.x + x * K, y: O.y + y * K });

const C = {
  tile: '#262626',
  head: '#313131',
  body: '#212121',
  icon: '#9d9d9d',
  text: '#ffffff',
};

type Rect = { x: number; y: number; w: number; h: number };

/** One per eval file in the PR (PrPage TREE, same order). */
export const TASKS = [
  'Asks for the order ID',
  'Double charge refund',
  'No order ID given',
  'Partial refund',
  'Looks up the order first',
  'Refund over the limit',
  'Wrong customer',
];
/** The task that opens up and becomes the eval sandbox (4th, as in Figma). */
export const FOCUS = 3;

export const ROW = { w: 224, h: 32, gap: 16 }; // gap = half a row (Figma)
export const HEAD = 32; // row header height (Figma)
const OPEN_H = 160; // the focus task once open
const ROW_X = 640 - ROW.w / 2;

/** Rows arrive one after another from T.evalsWrite. */
const STAGGER = 0.12;
/** Open the focus task (from T.sandboxIn), then the others leave; the morph starts at T.sandboxSplit. */
export const OPEN = 0.6;
export const LEAVE = 0.8;
export const MORPH = 1.1;

/** Row i's rect (Figma units) with the focus task `open` (0–1); the column stays centred. */
function rowRect(i: number, open: number): Rect {
  const hs = TASKS.map((_, j) => (j === FOCUS ? lerp(ROW.h, OPEN_H, open) : ROW.h));
  const total = hs.reduce((a, b) => a + b, 0) + ROW.gap * (TASKS.length - 1);
  let y = 360 - total / 2;
  for (let j = 0; j < i; j++) y += hs[j] + ROW.gap;
  return { x: ROW_X, y, w: ROW.w, h: hs[i] };
}

const Circle = () => (
  <svg width={12} height={12} viewBox="0 0 12 12">
    <circle cx={6} cy={6} r={5} fill="none" stroke={C.icon} strokeWidth={1} />
  </svg>
);

/** An eval task: icon cell + name, then an empty body when taller than its header. */
export function EvalTask({ r, name, opacity = 1 }: { r: Rect; name: string; opacity?: number }) {
  return (
    <div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, display: 'flex', flexDirection: 'column', opacity, overflow: 'hidden' }}>
      <div style={{ display: 'flex', height: HEAD, flexShrink: 0, background: C.tile }}>
        <div style={{ width: 32, background: C.head, display: 'grid', placeItems: 'center' }}>
          <Circle />
        </div>
        <div style={{ paddingLeft: 8, display: 'flex', alignItems: 'center', fontFamily: INTER, fontSize: 10, color: C.text, whiteSpace: 'nowrap' }}>{name}</div>
      </div>
      <div style={{ flex: 1, background: C.body }} />
    </div>
  );
}

/** Once `hideFocus`, World draws the focus task (it morphs into the sandbox). */
export function Opening({ t, hideFocus }: { t: number; hideFocus: boolean }) {
  const open = prog(t, T.sandboxIn, OPEN, ease.inOut);
  const leave = prog(t, T.sandboxIn + OPEN * 0.8, LEAVE, ease.in);
  return (
    <div style={{ position: 'absolute', left: O.x, top: O.y, width: 1280, height: 720, transform: `scale(${K})`, transformOrigin: '0 0' }}>
      {TASKS.map((name, i) => {
        if (hideFocus && i === FOCUS) return null;
        const a = prog(t, T.evalsWrite + i * STAGGER, 0.35, ease.out);
        if (a <= 0) return null;
        const r = rowRect(i, open);
        // the others slide away from the focus task, above up and below down
        const away = i === FOCUS ? 0 : leave * (i < FOCUS ? -1 : 1) * 120;
        const arrive = (1 - a) * 8;
        return <EvalTask key={i} r={{ ...r, y: r.y + away + arrive }} name={name} opacity={a * (i === FOCUS ? 1 : 1 - leave)} />;
      })}
    </div>
  );
}

/** The list's centre and the open focus task's rect, in world coords. */
export const LIST_C = toWorld(640, 360);
export const FOCUS_WORLD = (() => {
  const r = rowRect(FOCUS, 1);
  const a = toWorld(r.x, r.y);
  return { x0: a.x, y0: a.y, x1: a.x + r.w * K, y1: a.y + r.h * K };
})();

export const lerpRect = (a: { x0: number; y0: number; x1: number; y1: number }, b: typeof a, p: number) => ({
  x0: lerp(a.x0, b.x0, p),
  y0: lerp(a.y0, b.y0, p),
  x1: lerp(a.x1, b.x1, p),
  y1: lerp(a.y1, b.y1, p),
});

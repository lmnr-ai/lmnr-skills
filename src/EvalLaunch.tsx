import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { DISPLAY, INTER, MONO } from './fonts';
import { ease, FPS, lerp, prog, trackCam, trackVec, win, type Cam, type Key, type Vec } from './lib/anim';
import { derived, SUBTITLES, T } from './timeline';
import { AgentPanel, returnTargets, sandboxSpinnerPos } from './ui/AgentPanel';
import { ClusterPage } from './ui/ClusterPage';
import { Cursor } from './ui/Cursor';
import { EvalPage } from './ui/EvalPage';
import { L, rowCenter, SCREEN } from './ui/theme';
import { W } from './world/parts';
import { World } from './world/World';

// ── UI camera (screen coordinates of the 1440×900 app) ──────────────────
const SPIN = derived(() => sandboxSpinnerPos(T.sandboxStep + 0.5));
const RET_ = derived(returnTargets);

const UI_CAMERA = derived((): Key<Cam>[] => {
  const RET = RET_();
  return [
  { t: 0, v: { x: 720, y: 450, s: 1.12 } },
  { t: T.zoomReport, v: { x: 720, y: 450, s: 1.12 } },
  { t: T.zoomReport + 1.2, v: { x: 850, y: 560, s: 1.62 }, ease: ease.camera },
  { t: T.pullBack, v: { x: 850, y: 560, s: 1.62 } },
  { t: T.pullBack + 1.0, v: { x: 740, y: 440, s: 1.14 }, ease: ease.camera },
  { t: T.clickFixEvals - 1.4, v: { x: 740, y: 440, s: 1.14 } },
  { t: T.clickFixEvals - 0.1, v: { x: 1080, y: 250, s: 1.6 }, ease: ease.camera },
  { t: T.panelIn, v: { x: 1080, y: 250, s: 1.6 } },
  { t: T.panelIn + 1.0, v: { x: 840, y: 380, s: 1.6 }, ease: ease.camera },
  { t: T.sandboxStep, v: { x: 840, y: 380, s: 1.6 } },
  // Return from the world: tight on the PR link, then breathe out.
  { t: T.irisOut, v: { x: RET.pr.x, y: RET.pr.y, s: 2.4 } },
  { t: T.irisOut + 1.8, v: { x: 845, y: 470, s: 1.6 }, ease: ease.camera },
  { t: T.evalPageIn, v: { x: 845, y: 470, s: 1.6 } },
  { t: T.evalPageIn + 0.9, v: { x: 720, y: 450, s: 1.12 }, ease: ease.camera },
  { t: T.evalZoom, v: { x: 720, y: 450, s: 1.12 } },
  { t: T.evalZoom + 1.4, v: { x: 600, y: 270, s: 1.6 }, ease: ease.camera },
  { t: T.evalsOut, v: { x: 600, y: 270, s: 1.6 } },
  { t: T.evalsOut + 0.8, v: { x: 720, y: 450, s: 0.7 }, ease: ease.camera },
  ];
});

function uiCamera(t: number): Cam {
  if (t >= T.sandboxStep && t < T.irisOut) {
    // Zoom into the sandbox spinner: log-space scale so the push feels constant, accelerating into the cut.
    const from = trackCam(T.sandboxStep, UI_CAMERA());
    const p = prog(t, T.zoomSpinner, T.irisIn + 0.35 - T.zoomSpinner, ease.in);
    const s = Math.exp(lerp(Math.log(from.s), Math.log(14), p));
    const f = prog(t, T.zoomSpinner, 0.75, ease.inOut); // centered on the spinner before the iris opens
    const spin = SPIN();
    return { x: lerp(from.x, spin.x, f), y: lerp(from.y, spin.y, f), s };
  }
  return trackCam(t, UI_CAMERA());
}

// ── Cursor path ─────────────────────────────────────────────────────────
const at = (t: number, v: Vec, e = ease.camera): Key<Vec> => ({ t, v, ease: e });
const CURSOR = derived((): Key<Vec>[] => {
  const RET = RET_();
  return [
  at(0, { x: 900, y: 640 }),
  at(T.cursorToCluster, { x: 900, y: 640 }),
  at(T.clickCluster - 0.1, rowCenter(0)),
  at(T.clickCluster + 0.5, rowCenter(0)),
  at(T.clickCluster + 1.4, { x: 560, y: 600 }),
  at(T.pullBack + 0.4, { x: 560, y: 600 }),
  at(T.clickFixEvals - 0.1, L.fixBtn),
  at(T.clickFixEvals + 0.3, L.fixBtn),
  at(T.clickFixEvals + 1.2, { x: 760, y: 600 }),
  // after return
  at(T.irisOut, { x: 700, y: 640 }),
  at(T.clickEvalLink - 1.2, { x: 700, y: 640 }),
  at(T.clickEvalLink - 0.1, RET.link),
  at(T.clickEvalLink + 0.4, RET.link),
  at(T.clickEvalLink + 1.4, { x: 980, y: 700 }),
  ];
});
const CLICKS = derived(() => [T.clickCluster, T.clickFixEvals, T.clickEvalLink]);

function cursorOpacity(t: number) {
  if (t < T.irisIn) return win(t, 0.6, 0.3, T.clickFixEvals + 1.0, 0.4);
  return win(t, T.clickEvalLink - 1.6, 0.3, T.clickEvalLink + 1.0, 0.4);
}

// ── Pieces ──────────────────────────────────────────────────────────────
function Backdrop() {
  return (
    <AbsoluteFill style={{ background: W.bg }}>
      <svg width={1920} height={1080}>
        <defs>
          <pattern id="bgdots" width={40} height={40} patternUnits="userSpaceOnUse">
            <circle cx={0.5} cy={0.5} r={1.1} fill={W.dot} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bgdots)" />
      </svg>
    </AbsoluteFill>
  );
}

/** The app in a window: the "screen recording". */
function Screen({ t }: { t: number }) {
  const cam = uiCamera(t);
  const onEvals = t >= T.evalPageIn;
  const panel = onEvals ? 1 - prog(t, T.evalPageIn - 0.05, 0.35, ease.inOut) : prog(t, T.panelIn, 0.45, ease.out);
  const cursor = trackVec(t, CURSOR());
  const fade = 1 - prog(t, T.evalsOut + 0.2, 0.6);
  return (
    <AbsoluteFill style={{ opacity: fade * prog(t, 0, 0.5) }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: SCREEN.w,
          height: SCREEN.h,
          transformOrigin: '0 0',
          transform: `translate(${960 - cam.x * cam.s}px, ${540 - cam.y * cam.s}px) scale(${cam.s})`,
        }}
      >
        <div style={{ position: 'absolute', inset: 0, borderRadius: 10, overflow: 'hidden', fontFamily: INTER, background: '#080808', boxShadow: '0 0 0 1px #2c2c2c, 0 40px 120px rgba(0,0,0,.6)' }}>
          {onEvals ? <EvalPage t={t} /> : <ClusterPage t={t} push={panel} />}
          <AgentPanel t={t} slide={panel} />
          <Cursor t={t} x={cursor.x} y={cursor.y} opacity={cursorOpacity(t)} clicks={CLICKS()} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

function Iris({ r, children }: { r: number; children: React.ReactNode }) {
  return <AbsoluteFill style={{ clipPath: `circle(${r}px at 960px 540px)` }}>{children}</AbsoluteFill>;
}

function Title({ t }: { t: number }) {
  const a = prog(t, T.titleIn, 0.9, ease.out);
  const b = prog(t, T.titleSub, 0.8, ease.out);
  const out = prog(t, T.end - 0.6, 0.6);
  return (
    <AbsoluteFill style={{ display: 'grid', placeItems: 'center', opacity: 1 - out }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <div
          style={{
            fontFamily: DISPLAY,
            fontWeight: 500,
            fontSize: 92,
            lineHeight: 1,
            letterSpacing: -2.5,
            color: '#fff',
            opacity: a,
            transform: `translateY(${(1 - a) * 24}px)`,
            filter: `blur(${(1 - a) * 8}px)`,
          }}
        >
          Auto-evals
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 12,
            opacity: b,
            transform: `translateY(${(1 - b) * 14}px)`,
          }}
        >
          <span style={{ fontFamily: DISPLAY, fontSize: 27, lineHeight: 1, color: W.dim, marginBottom: -4 }}>on</span>
          <Img src={staticFile('laminar-logo.svg')} style={{ height: 26, display: 'block', filter: 'brightness(0) invert(1)' }} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

function Subtitles({ t }: { t: number }) {
  const line = SUBTITLES.find((s) => t >= s.start && t < s.end);
  if (!line) return null;
  const o = win(t, line.start, 0.12, line.end - 0.12, 0.12);
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        bottom: 64,
        transform: 'translateX(-50%)',
        maxWidth: 1240,
        width: 'max-content',
        padding: '10px 20px',
        background: '#000',
        color: '#fff',
        fontFamily: MONO,
        fontSize: 31,
        lineHeight: 1.35,
        textAlign: 'center',
        opacity: o,
      }}
    >
      {line.text}
    </div>
  );
}

/** `rev` only forces a re-render when the editor retimes beats. */
export function EvalLaunch({ subtitles = true }: { subtitles?: boolean; rev?: number }) {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // The app until the spinner match-cut; after that the world carries through the PR and eval runs.
  const showProduct = t < T.irisIn + 0.6;
  const showWorld = t >= T.irisIn && t < T.titleIn + 0.2;
  const irisIn = prog(t, T.irisIn, 0.55, ease.in) * 1250;

  return (
    <AbsoluteFill style={{ background: W.bg }}>
      <Backdrop />
      {showProduct && <Screen t={t} />}
      {showWorld && (
        <Iris r={irisIn}>
          <World t={t} />
        </Iris>
      )}
      {t >= T.titleIn - 0.2 && <Title t={t} />}
      {subtitles && <Subtitles t={t} />}
    </AbsoluteFill>
  );
}

import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { DISPLAY, INTER, MONO } from './fonts';
import { ease, fitCam, FPS, lerp, prog, trackCam, trackVec, win, type Cam, type Key, type Vec } from './lib/anim';
import { derived, SUBTITLES, T, type Variant } from './timeline';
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
  // straight from the report to the button (no pull back in between)
  { t: T.clickFixEvals - 1.1, v: { x: 850, y: 560, s: 1.62 } },
  // tight on the preset "Fix and create evals" button for the click (the app's top edge stays at the frame's top)
  { t: T.clickFixEvals - 0.1, v: { x: L.fixBtn.x, y: 180, s: 3.0 }, ease: ease.camera },
  { t: T.panelIn, v: { x: L.fixBtn.x, y: 180, s: 3.0 } },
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
  ];
});

function uiCamera(t: number): Cam {
  if (t >= T.sandboxStep && t < T.irisOut) {
    // Zoom straight into the start_sandbox spinner until its empty centre is the whole frame (the spinner ring is
    // 5.25 px in radius, so at s 600 it sits ~3000 px off screen): log-space scale, accelerating into the cut.
    const from = trackCam(T.sandboxStep, UI_CAMERA());
    const p = prog(t, T.zoomSpinner, T.irisIn + 0.35 - T.zoomSpinner, ease.in);
    const s = Math.exp(lerp(Math.log(from.s), Math.log(600), p));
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
function Screen({ t, band }: { t: number; band: number }) {
  const cam = fitCam(uiCamera(t), band);
  const onEvals = t >= T.evalPageIn;
  const panel = onEvals ? 1 - prog(t, T.evalPageIn - 0.05, 0.35, ease.inOut) : prog(t, T.panelIn, 0.45, ease.out);
  const cursor = trackVec(t, CURSOR());
  return (
    <AbsoluteFill style={{ opacity: prog(t, 0, 0.5) }}>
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

/** The blank screen inside the spinner: the panel's background fades to the world's, then the world fades in on it. */
function Blank({ t }: { t: number }) {
  const o = prog(t, T.irisIn + 0.15, 0.2, ease.inOut); // once the ring has flown off screen
  return o > 0 ? <AbsoluteFill style={{ background: W.bg, opacity: o }} /> : null;
}

/**
 * End cards, as in the Signals launch video: hard cuts on #1a1a1a, first "laminar.sh/evals" (General Sans 500,
 * 52 px at 720p → 78 px here), then the Laminar logo (252.9 × 43.9 at 720p → ×1.5).
 */
function EndCards({ t }: { t: number }) {
  const logo = t >= T.titleSub;
  return (
    <AbsoluteFill style={{ background: '#1a1a1a', display: 'grid', placeItems: 'center' }}>
      {logo ? (
        <Img src={staticFile('conclusion-logo.svg')} style={{ display: 'block', width: 252.927 * 1.5, height: 43.907 * 1.5 }} />
      ) : (
        <span style={{ fontFamily: DISPLAY, fontWeight: 500, fontSize: 78, lineHeight: 'normal', letterSpacing: 0, color: '#fff' }}>laminar.sh/evals</span>
      )}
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

// ── On-screen text (the version for watching without sound) ────────────
const BAND = 210; // px of the frame kept free at the bottom while a line is up

/**
 * 0–1: how much of the bottom band is reserved. Lines closer than 2.5 s share one reservation, so the
 * picture only resizes at real pauses (and at the title), with a clean ease rather than per line.
 */
function bandAt(t: number) {
  const spans: [number, number][] = [];
  for (const s of SUBTITLES) {
    const last = spans[spans.length - 1];
    if (last && s.start - last[1] < 2.5) last[1] = s.end;
    else spans.push([s.start, s.end]);
  }
  let v = 0;
  for (const [a, b] of spans) v = Math.max(v, prog(t, a - 0.8, 0.7, ease.inOut) * (1 - prog(t, b + 0.1, 0.7, ease.inOut)));
  return v;
}

/**
 * Progressive blur from `top` to the bottom edge: stacked backdrop blurs, each doubling and starting a step lower,
 * under a gradient that dims toward the bottom.
 */
// Eased scrim: a plain linear ramp starts with a sudden slope, which reads as a line at its top edge.
// Sample a smoothstep curve into many stops so the darkening starts (and ends) with zero slope.
const SCRIM = (() => {
  const stops = Array.from({ length: 17 }, (_, i) => {
    const x = i / 16;
    const a = 0.8 * x * x * (3 - 2 * x);
    return `rgba(18,18,18,${a.toFixed(3)}) ${(x * 100).toFixed(1)}%`;
  });
  return `linear-gradient(to bottom, ${stops.join(', ')})`;
})();

function ProgressiveBlur({ top, amount }: { top: number; amount: number }) {
  const h = 1080 - top;
  const blurs = [1, 2, 4, 8, 16, 32];
  const step = 100 / (blurs.length + 1); // % of the blurred area
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top, height: h, opacity: amount, pointerEvents: 'none' }}>
      {blurs.map((b, i) => {
        const m = `linear-gradient(to bottom, transparent ${i * step}%, rgba(0,0,0,0.5) ${(i + 0.75) * step}%, #000 ${(i + 1.5) * step}%)`;
        return <div key={b} style={{ position: 'absolute', inset: 0, backdropFilter: `blur(${b}px)`, WebkitBackdropFilter: `blur(${b}px)`, maskImage: m, WebkitMaskImage: m }} />;
      })}
      <div style={{ position: 'absolute', inset: 0, background: SCRIM }} />
    </div>
  );
}

/** One line at a time, large and quiet: words rise in one after another, the line fades out together. */
function OnScreenText({ t, band }: { t: number; band: number }) {
  const line = SUBTITLES.find((s) => t >= s.start && t < s.end);
  if (!line) return null;
  const words = line.text.split(' ');
  const out = 1 - prog(t, line.end - 0.25, 0.25, ease.in);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1080 - band,
        height: band,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 160px 12px',
        boxSizing: 'border-box',
        opacity: out,
      }}
    >
      <div style={{ fontFamily: DISPLAY, fontWeight: 400, fontSize: 46, lineHeight: 1.25, letterSpacing: -0.8, color: '#f4f4f4', textAlign: 'center', textWrap: 'balance', maxWidth: 1500 }}>
        {words.map((w, i) => {
          const a = prog(t, line.start + i * 0.045, 0.45, ease.out);
          return (
            <span key={i} style={{ display: 'inline-block', opacity: a, transform: `translateY(${(1 - a) * 10}px)`, filter: `blur(${(1 - a) * 4}px)`, whiteSpace: 'pre' }}>
              {w}
              {i < words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** `rev` only forces a re-render when the editor retimes beats. */
export function EvalLaunch({ subtitles = true, variant = 'subtitles' }: { subtitles?: boolean; variant?: Variant; rev?: number }) {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // The app until the spinner match-cut; after that the world carries through the PR and eval runs.
  const showProduct = t < T.irisIn + 0.4;  // the zoom ends at irisIn + 0.35
  const showWorld = t >= T.irisIn + 0.35 && t < T.titleIn + 0.2;
  const worldIn = prog(t, T.irisIn + 0.35, 0.3, ease.out);
  // The text version keeps the bottom of the frame free while a line is up; every camera fits above it.
  const band = variant === 'text' ? BAND * bandAt(t) : 0;

  return (
    <AbsoluteFill style={{ background: W.bg }}>
      <Backdrop />
      {showProduct && <Screen t={t} band={band} />}
      {t >= T.irisIn + 0.15 && t < T.irisIn + 0.7 && <Blank t={t} />}
      {showWorld && (
        <AbsoluteFill style={{ opacity: worldIn }}>
          <World t={t} band={band} />
        </AbsoluteFill>
      )}
      {/* …and whatever runs into the band is progressively blurred and dimmed, so close-ups never fight the text */}
      {band > 0.5 && <ProgressiveBlur top={1080 - band - 70} amount={band / BAND} />}
      {t >= T.titleIn && <EndCards t={t} />}
      {subtitles && (variant === 'text' ? <OnScreenText t={t} band={BAND} /> : <Subtitles t={t} />)}
    </AbsoluteFill>
  );
}

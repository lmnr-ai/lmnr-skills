import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { DISPLAY, MONO } from './fonts';
import { ease, FPS, lerp, press, prog, trackCam, trackVec, win, type Cam, type Key, type Vec } from './lib/anim';
import { derived, SUBTITLES, T } from './timeline';
import { AgentVersionsPage, PAGE, scrollTo, type PageState } from './ui/AgentVersionsPage';
import { Cursor } from './ui/Cursor';
import { SCREEN } from './ui/theme';
import { W } from './world/parts';
import { World } from './world/World';

// ── Product chapter: page state ─────────────────────────────────────────
/** Scrolled so v3's system prompt and tools diffs fill the view. */
const DIFF_SCROLL = 300;

const pageState = (t: number): PageState => ({
  agentsAt: T.agentsIn,
  chartAt: T.chartGrow,
  versionsAt: T.versionsIn,
  rowGap: T.rowGap,
  expand: prog(t, T.clickV3 + 0.05, 0.45, ease.inOut),
  scroll: scrollTo(t, T.scrollDiff, 0, DIFF_SCROLL),
  hoverV3: win(t, T.clickV3 - 0.25, 0.15, T.clickV3 + 0.6, 0.3),
  pressV3: press(t, T.clickV3, 0.2),
});

// ── UI camera (screen coordinates of the 1440×900 app) ──────────────────
const DOT = PAGE.v3Dot(DIFF_SCROLL);
const PROMPT_Y = PAGE.details('prompt', DIFF_SCROLL) + PAGE.promptH / 2;
const TOOLS_Y = PAGE.details('tools', DIFF_SCROLL) + PAGE.toolsH / 2;

const UI_CAMERA = derived((): Key<Cam>[] => [
  { t: 0, v: { x: 720, y: 450, s: 1.1 } },
  { t: T.framePage, v: { x: 720, y: 450, s: 1.1 } },
  // "Laminar finds the agents…": the Agents list and the agent's title
  { t: T.framePage + 1.2, v: { x: 570, y: 330, s: 1.7 }, ease: ease.camera },
  { t: T.chartGrow - 0.5, v: { x: 570, y: 330, s: 1.7 } },
  // "Each change…": the chart and the version timeline
  { t: T.chartGrow + 0.7, v: { x: 850, y: 440, s: 1.58 }, ease: ease.camera },
  { t: T.scrollDiff, v: { x: 850, y: 440, s: 1.58 } },
  // "…exactly what changed": the system prompt diff, then the tools diff
  { t: T.scrollDiff + 1.1, v: { x: 960, y: PROMPT_Y, s: 1.72 }, ease: ease.camera },
  { t: T.toolsFocus, v: { x: 960, y: PROMPT_Y, s: 1.72 } },
  { t: T.toolsFocus + 1.0, v: { x: 960, y: TOOLS_Y, s: 1.72 }, ease: ease.camera },
  { t: T.zoomDot, v: { x: 960, y: TOOLS_Y, s: 1.72 } },
]);

/** Final scale of the dive: v3's 6 px dot is ~250 px across when the iris opens inside it. */
const DIVE_S = 46;

function uiCamera(t: number): Cam {
  if (t >= T.zoomDot) {
    // Dive into v3's dot: log-space scale so the push feels constant, accelerating into the cut.
    const from = trackCam(T.zoomDot, UI_CAMERA());
    const p = prog(t, T.zoomDot, T.irisIn + 0.2 - T.zoomDot, ease.in);
    const s = Math.exp(lerp(Math.log(from.s), Math.log(DIVE_S), p));
    const f = prog(t, T.zoomDot, 1.0, ease.inOut);
    return { x: lerp(from.x, DOT.x, f), y: lerp(from.y, DOT.y, f), s };
  }
  return trackCam(t, UI_CAMERA());
}

// ── Cursor ──────────────────────────────────────────────────────────────
const at = (t: number, v: Vec, e = ease.camera): Key<Vec> => ({ t, v, ease: e });
const CURSOR = derived((): Key<Vec>[] => [
  at(0, { x: 980, y: 700 }),
  at(T.cursorIn, { x: 980, y: 700 }),
  at(T.clickV3 - 0.1, PAGE.v3Row(0)),
  at(T.clickV3 + 0.3, PAGE.v3Row(0)),
  at(T.clickV3 + 1.2, { x: 1120, y: 660 }),
]);
const CLICKS = derived(() => [T.clickV3]);
const cursorOpacity = (t: number) => win(t, T.cursorIn, 0.3, T.clickV3 + 0.9, 0.4);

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
        <div style={{ position: 'absolute', inset: 0, borderRadius: 10, overflow: 'hidden', boxShadow: '0 0 0 1px #2c2c2c, 0 40px 120px rgba(0,0,0,.6)' }}>
          <AgentVersionsPage t={t} s={pageState(t)} />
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
          Agent Versions
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, opacity: b, transform: `translateY(${(1 - b) * 14}px)` }}>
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
export function AgentVersionsLaunch({ subtitles = true }: { subtitles?: boolean; rev?: number }) {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // The app until the dot match-cut; the world carries the diagrams and the payoff window.
  const showProduct = t < T.irisIn + 0.6;
  const showWorld = t >= T.irisIn && t < T.titleIn + 0.2;
  // The iris opens from the dot's own size at that moment, so the world appears inside it.
  const dotR = 3 * uiCamera(Math.min(t, T.irisIn + 0.6)).s;
  const irisR = Math.max(dotR, prog(t, T.irisIn, 0.6, ease.in) * 1250);

  return (
    <AbsoluteFill style={{ background: W.bg }}>
      <Backdrop />
      {showProduct && <Screen t={t} />}
      {showWorld && (
        <Iris r={irisR}>
          <World t={t} />
        </Iris>
      )}
      {t >= T.titleIn - 0.2 && <Title t={t} />}
      {subtitles && <Subtitles t={t} />}
    </AbsoluteFill>
  );
}

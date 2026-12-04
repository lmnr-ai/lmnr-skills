import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { DISPLAY, MONO } from './fonts';
import { ease, fitCam, FPS, lerp, press, prog, trackCam, trackVec, win, type Cam, type Key, type Vec } from './lib/anim';
import { derived, SUBTITLES, T, type Variant } from './timeline';
import { AgentVersionsPage, PAGE, scrollTo, type PageState } from './ui/AgentVersionsPage';
import { Cursor } from './ui/Cursor';
import { SCREEN } from './ui/theme';
import { W } from './world/parts';
import { World } from './world/World';

// ── Product chapter: page state ─────────────────────────────────────────
/** Scrolled so v3's system prompt and tools diffs sit together under one framing, its dot still in view. */
const DIFF_SCROLL = 370;

const pageState = (t: number): PageState => ({
  agentsAt: T.agentsIn,
  chartAt: T.chartGrow,
  versionsAt: T.versionsIn,
  listGap: T.listGap,
  expand: prog(t, T.clickV3 + 0.05, 0.45, ease.inOut),
  scroll: scrollTo(t, T.scrollDiff, 0, DIFF_SCROLL),
  hoverV3: win(t, T.clickV3 - 0.25, 0.15, T.clickV3 + 0.6, 0.3),
  pressV3: press(t, T.clickV3, 0.2),
});

// ── UI camera (screen coordinates of the 1440×900 app) ──────────────────
/**
 * v3's dot, the target of the zoom to blank. Measured on stills at s ≈ 40, the rendered dot sits 2 px right of and
 * 1 px below PAGE.v3Dot (sub-pixel font and flex rounding in the pill); at s 600 that is 1200 px, so it matters.
 */
const DOT = { x: PAGE.v3Dot(DIFF_SCROLL).x + 2, y: PAGE.v3Dot(DIFF_SCROLL).y + 1 };
/** Both diffs, centred a little low so they clear the text's blur. */
const DIFFS_Y = (PAGE.details('prompt', DIFF_SCROLL) + PAGE.details('tools', DIFF_SCROLL) + PAGE.toolsH) / 2 + 40;

/** The page with the Agents list and the agent's title, chart and version skeletons below. */
const PAGE_CAM = { x: 744, y: 360, s: 1.5 };
/** The chart and the three versions under it. */
const CHART_CAM = { x: 968, y: 410, s: 1.75 };
/** Tight on v3's row for the click (its pill and title fill the frame). */
const CLICK_CAM = { x: PAGE.v3Row(0).x - 60, y: PAGE.v3Row(0).y + 8, s: 3.4 };
/** Tight on both diffs, the window's right edge at the frame's (the dive then pans up to v3's dot as it zooms). */
const DIFFS_CAM = { x: 832, y: DIFFS_Y, s: 2.0 };

const UI_CAMERA = derived((): Key<Cam>[] => [
  { t: 0, v: PAGE_CAM },
  { t: T.toChart, v: PAGE_CAM },
  // "Every prompt or tool change": the chart, with the version timeline under it
  { t: T.toChart + 1.1, v: CHART_CAM, ease: ease.camera },
  { t: T.toClick, v: CHART_CAM },
  // "Open one": tight on v3's row for the click
  { t: T.clickV3 - 0.15, v: CLICK_CAM, ease: ease.camera },
  { t: T.scrollDiff, v: CLICK_CAM },
  // "…to see what changed.": the system prompt diff and the tools diff, as the page scrolls to them
  { t: T.scrollDiff + 1.1, v: DIFFS_CAM, ease: ease.camera },
  { t: T.zoomDot, v: DIFFS_CAM },
]);

function uiCamera(t: number): Cam {
  if (t >= T.zoomDot) {
    // Zoom straight into the centre of v3's 6 px dot until the dot is the whole frame (at s 600 it is ~3600 px
    // across): log-space scale, accelerating into the cut.
    const from = trackCam(T.zoomDot, UI_CAMERA());
    const p = prog(t, T.zoomDot, T.irisIn + 0.35 - T.zoomDot, ease.in);
    const s = Math.exp(lerp(Math.log(from.s), Math.log(600), p));
    const f = prog(t, T.zoomDot, 0.75, ease.inOut); // centred on the dot well before it fills the frame
    return { x: lerp(from.x, DOT.x, f), y: lerp(from.y, DOT.y, f), s };
  }
  return trackCam(t, UI_CAMERA());
}

// ── Cursor ──────────────────────────────────────────────────────────────
const at = (t: number, v: Vec, e = ease.camera): Key<Vec> => ({ t, v, ease: e });
const CURSOR = derived((): Key<Vec>[] => [
  at(0, { x: 1000, y: 640 }),
  at(T.toClick, { x: 1000, y: 640 }),
  at(T.clickV3 - 0.1, PAGE.v3Row(0)),
  at(T.clickV3 + 0.35, PAGE.v3Row(0)),
  at(T.clickV3 + 1.2, { x: 1120, y: 660 }),
]);
const CLICKS = derived(() => [T.clickV3]);
const cursorOpacity = (t: number) => win(t, T.toClick, 0.3, T.clickV3 + 0.7, 0.4);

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
  const cursor = trackVec(t, CURSOR());
  return (
    <AbsoluteFill style={{ opacity: prog(t, 0, 0.4) }}>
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

/** The blank screen inside v3's dot: the dot's colour fades to the world's background, then the world fades in on it. */
function Blank({ t }: { t: number }) {
  const o = prog(t, T.irisIn + 0.15, 0.2, ease.inOut); // once the ring has flown off screen
  return o > 0 ? <AbsoluteFill style={{ background: W.bg, opacity: o }} /> : null;
}

/**
 * End cards, as in the Signals launch video: hard cuts on #1a1a1a, first the feature's docs page (General Sans 500,
 * 52 px at 720p → 78 px here), then the Laminar logo (252.9 × 43.9 at 720p → ×1.5).
 */
export const END_URL = 'laminar.sh/docs/tracing/agent-versions';
function EndCards({ t }: { t: number }) {
  const logo = t >= T.titleSub;
  return (
    <AbsoluteFill style={{ background: '#1a1a1a', display: 'grid', placeItems: 'center' }}>
      {logo ? (
        <Img src={staticFile('conclusion-logo.svg')} style={{ display: 'block', width: 252.927 * 1.5, height: 43.907 * 1.5 }} />
      ) : (
        <span style={{ fontFamily: DISPLAY, fontWeight: 500, fontSize: 78, lineHeight: 'normal', letterSpacing: 0, color: '#fff' }}>{END_URL}</span>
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
const SUB_BAND = 150; // px kept free for the subtitle box in the subtitled cut, the whole film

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
  for (const [a, b] of spans) {
    // A span that starts in the first second is reserved from frame 0, so the opening shot doesn't shrink as it fades in.
    const inP = a < 1 ? 1 : prog(t, a - 0.8, 0.7, ease.inOut);
    v = Math.max(v, inP * (1 - prog(t, b + 0.1, 0.7, ease.inOut)));
  }
  return v;
}

/**
 * Progressive blur from `top` to the bottom edge: stacked backdrop blurs, each doubling and starting a step lower,
 * under a gradient that dims toward the bottom.
 */
function ProgressiveBlur({ top, amount }: { top: number; amount: number }) {
  const h = 1080 - top;
  const blurs = [1, 2, 4, 8, 16, 32];
  const step = 100 / (blurs.length + 1); // % of the blurred area
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top, height: h, opacity: amount, pointerEvents: 'none' }}>
      {blurs.map((b, i) => {
        const m = `linear-gradient(to bottom, transparent ${i * step}%, #000 ${(i + 1) * step}%)`;
        return <div key={b} style={{ position: 'absolute', inset: 0, backdropFilter: `blur(${b}px)`, WebkitBackdropFilter: `blur(${b}px)`, maskImage: m, WebkitMaskImage: m }} />;
      })}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to bottom, rgba(18,18,18,0), rgba(18,18,18,0.55) 45%, rgba(18,18,18,0.8))` }} />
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
export function AgentVersionsLaunch({ subtitles = true, variant = 'subtitles' }: { subtitles?: boolean; variant?: Variant; rev?: number }) {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // The app until the dot is the whole frame; after that the world carries the diagrams and the payoff window.
  const showProduct = t < T.irisIn + 0.4; // the zoom ends at irisIn + 0.35
  const showWorld = t >= T.irisIn + 0.35 && t < T.titleIn + 0.2;
  const worldIn = prog(t, T.irisIn + 0.35, 0.3, ease.out);
  // The text version keeps the bottom of the frame free while a line is up; every camera fits above it.
  // The subtitled cut keeps a constant SUB_BAND free for the subtitle box (same refit, no resizing, no blur).
  const band = variant === 'text' ? BAND * bandAt(t) : SUB_BAND;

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
      {variant === 'text' && band > 0.5 && <ProgressiveBlur top={1080 - band - 70} amount={band / BAND} />}
      {t >= T.titleIn && <EndCards t={t} />}
      {subtitles && (variant === 'text' ? <OnScreenText t={t} band={BAND} /> : <Subtitles t={t} />)}
    </AbsoluteFill>
  );
}

import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { FOCUS } from './data';
import { DISPLAY, INTER, MONO } from './fonts';
import { ease, fitCam, FPS, lerp, prog, trackCam, trackVec, win, type Cam, type Key, type Vec } from './lib/anim';
import { derived, SUBTITLES, T, type Variant } from './timeline';
import { Cursor } from './ui/Cursor';
import { llmIconCenter, panelOpen, returnCam, ROWS, SessionPage, threadW, turnBox, workedCenter } from './ui/SessionPage';
import { sessionRowCenter, SessionsPage } from './ui/SessionsPage';
import { C, PANEL_W, SCREEN } from './ui/theme';
import { TracePanel } from './ui/TracePanel';
import { W } from './world/parts';
import { World } from './world/World';

// ── UI camera (screen coordinates of the 1440×900 app) ──────────────────
// The whole app, edge to edge (1440 px at s 1.33): the table and the thread both read at this size.
const FULL = { x: 720, y: 450, s: 1.33 };
const ICON = derived(() => llmIconCenter(FOCUS, T.zoomIcon));

const UI_CAMERA = derived((): Key<Cam>[] => {
  const back = returnCam().cam;
  // "Long pauses are marked." / "Every turn shows its work.": the 2h divider and the failed turn under it
  const r = ROWS()[FOCUS];
  const box = turnBox(FOCUS, 0);
  const turn = { x: (box.x0 + box.x1) / 2, y: ((r.divider?.y ?? box.y0) + box.y1) / 2, s: 2.0 };
  // the click: tight on the failed turn's worked row (the button about a quarter of the frame wide)
  const w = workedCenter(FOCUS, T.clickTrace);
  const click = { x: w.x + 40, y: w.y, s: 3.0 };
  // the opened trace's transcript, with the end of the chat still beside it
  const panel = { x: SCREEN.w - PANEL_W / 2 - 60, y: 300, s: 1.7 };
  // the bottom of the thread, where the live turn arrives: the thread column alone (x 0–960), its last turn
  // above the text band
  const live = { x: 480, y: 650, s: 2.0 };
  return [
    { t: 0, v: FULL },
    { t: T.frameTurn, v: FULL },
    { t: T.frameTurn + 1.2, v: turn, ease: ease.camera },
    { t: T.zoomIcon, v: turn },
    // back from the world: the same turn, same size and place; then straight in on the button
    { t: T.uiReturn, v: back },
    { t: T.clickZoom, v: back },
    { t: T.clickZoom + 1.1, v: click, ease: ease.camera },
    { t: T.pullBack, v: click },
    { t: T.pullBack + 1.2, v: FULL, ease: ease.camera },
    { t: T.zoomPanel, v: FULL },
    { t: T.zoomPanel + 1.2, v: panel, ease: ease.camera },
    { t: T.liveTurn, v: panel },
    { t: T.liveTurn + 1.2, v: live, ease: ease.camera },
  ];
});

function uiCamera(t: number): Cam {
  if (t >= T.zoomIcon && t < T.uiReturn) {
    // Zoom straight into the failed turn's LLM icon until its empty centre is the whole frame (the bubble's
    // inside is ~5 px in radius, so at s 600 its outline sits ~3000 px off screen): log-space scale,
    // accelerating into the cut.
    const from = trackCam(T.zoomIcon, UI_CAMERA());
    const p = prog(t, T.zoomIcon, T.cut + 0.35 - T.zoomIcon, ease.in);
    const s = Math.exp(lerp(Math.log(from.s), Math.log(600), p));
    const f = prog(t, T.zoomIcon, 0.75, ease.inOut); // centred on the icon well before the blank
    const c = ICON();
    return { x: lerp(from.x, c.x, f), y: lerp(from.y, c.y, f), s };
  }
  return trackCam(t, UI_CAMERA());
}

// ── Cursor path ─────────────────────────────────────────────────────────
const at = (t: number, v: Vec, e = ease.camera): Key<Vec> => ({ t, v, ease: e });
const CURSOR = derived((): Key<Vec>[] => {
  const w = workedCenter(FOCUS, T.clickTrace);
  return [
    at(0, { x: 900, y: 620 }),
    at(T.cursorToRow, { x: 900, y: 620 }),
    at(T.clickSession - 0.1, sessionRowCenter(0)),
    at(T.clickSession + 0.3, sessionRowCenter(0)),
    at(T.clickSession + 1.2, { x: 1180, y: 420 }),
    // payoff: in from the lower right of the close-up, onto the worked row
    at(T.clickZoom + 0.6, { x: w.x + 170, y: w.y + 80 }),
    at(T.clickTrace - 0.1, w),
    at(T.clickTrace + 0.3, w),
    at(T.clickTrace + 1.2, { x: w.x + 260, y: w.y + 120 }),
  ];
});
const CLICKS = derived(() => [T.clickSession, T.clickTrace]);

function cursorOpacity(t: number) {
  if (t < T.cut) return win(t, 0.6, 0.3, T.clickSession + 0.9, 0.4);
  return win(t, T.clickZoom + 0.4, 0.3, T.clickTrace + 0.9, 0.4);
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
  const cursor = trackVec(t, CURSOR());
  const open = panelOpen(t);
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
        <div style={{ position: 'absolute', inset: 0, borderRadius: 10, overflow: 'hidden', fontFamily: INTER, background: C.bg, boxShadow: '0 0 0 1px #2c2c2c, 0 40px 120px rgba(0,0,0,.6)' }}>
          {t >= T.sessionIn ? <SessionPage t={t} /> : <SessionsPage t={t} />}
          {open > 0 && <TracePanel t={t} x={threadW(t)} w={PANEL_W} />}
          <Cursor t={t} x={cursor.x} y={cursor.y} opacity={cursorOpacity(t)} clicks={CLICKS()} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

/** The blank screen inside the icon: the page's background fades to the world's, then the world fades in on it. */
function Blank({ t }: { t: number }) {
  const o = prog(t, T.cut + 0.15, 0.2, ease.inOut); // once the bubble's outline has flown off screen
  return o > 0 ? <AbsoluteFill style={{ background: W.bg, opacity: o }} /> : null;
}

/**
 * End cards, as in the Signals launch video: hard cuts on #1a1a1a, first the docs page for sessions (General Sans 500,
 * 52 px at 720p → 78 px here), then the Laminar logo (252.9 × 43.9 at 720p → ×1.5).
 */
const END_URL = 'laminar.sh/docs/tracing/sessions';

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
export function SessionViewLaunch({ subtitles = true, variant = 'subtitles' }: { subtitles?: boolean; variant?: Variant; rev?: number }) {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // The app until the zoom into the icon goes blank; the world until its turn card has grown into the app
  // window (the same page at the same framing), then the app again.
  const showProduct = t < T.cut + 0.4 || t >= T.uiReturn; // the zoom ends at cut + 0.35
  const showWorld = t >= T.cut + 0.35 && t < T.uiReturn;
  const worldIn = prog(t, T.cut + 0.35, 0.3, ease.out);
  // The text version keeps the bottom of the frame free while a line is up; every camera fits above it.
  const band = variant === 'text' ? BAND * bandAt(t) : 0;

  return (
    <AbsoluteFill style={{ background: W.bg }}>
      <Backdrop />
      {showProduct && <Screen t={t} band={band} />}
      {t >= T.cut + 0.15 && t < T.cut + 0.7 && <Blank t={t} />}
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

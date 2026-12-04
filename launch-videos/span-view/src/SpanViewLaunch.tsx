import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from 'remotion';
import { DISPLAY, INTER, MONO } from './fonts';
import { ease, fitCam, FPS, press, prog, trackCam, trackVec, win, type Cam, type Key, type Vec } from './lib/anim';
import { STYLE } from './look';
import { MUSIC, type Music } from './music';
import { OPENED } from './data';
import { derived, SUBTITLES, T, type Variant } from './timeline';
import { Cursor } from './ui/Cursor';
import { Shell } from './ui/Shell';
import { ContextCard, ctxButton, failedRow, linkButton, SpanPanel } from './ui/SpanPanel';
import { CARD, PANEL_Y, SCREEN, SPAN_W, TRACE_W } from './ui/theme';
import { rowCenter, TracePanel } from './ui/TracePanel';
import { TracesPage } from './ui/TracesPage';

// ── Layout: the trace side panel over the traces table; the span panel opens at its right ──
const spanW = (t: number) => SPAN_W * prog(t, T.spanIn, 0.35, ease.out);
const SPAN_X = SCREEN.w - SPAN_W; // once open
// The side panel is right-aligned inside the content card (inside its 1px left and top borders).
const INNER = { w: CARD.w - 1, h: CARD.h - 2 };
/** Span-panel point → screen point (span panel fully open). */
const sp = (v: Vec): Vec => ({ x: SPAN_X + v.x, y: PANEL_Y + v.y });

// ── UI camera (screen coordinates of the 1440×900 app) ──────────────────
const at = <V,>(t: number, v: V, e = ease.camera): Key<V> => ({ t, v, ease: e });
const UI_CAMERA = derived((): Key<Cam>[] => {
  const full = { x: 720, y: 450, s: 1.3 };
  const span = { x: SPAN_X + SPAN_W / 2, y: 300, s: 2.0 }; // the whole span view: header, Input, Output
  const tools = { x: SPAN_X + SPAN_W / 2, y: 415, s: 2.1 }; // the tool rows, with room for the opened result
  const card = { x: SPAN_X + SPAN_W / 2 + 22, y: 395, s: 3.0 }; // the failed result's card and its header
  const history = { x: SPAN_X + SPAN_W / 2, y: 425, s: 2.0 }; // the context card and the history below it
  return [
    at(0, full),
    at(T.toSpan, full),
    at(T.toSpan + 1.3, span),
    at(T.toTools, span),
    at(T.toTools + 1.1, tools),
    at(T.toLink, tools),
    at(T.toLink + 1.0, card),
    at(T.toContext, card),
    at(T.toContext + 1.1, history),
  ];
});
const uiCamera = (t: number): Cam => trackCam(t, UI_CAMERA());

// ── Cursor path (screen coordinates) ────────────────────────────────────
const CURSOR = derived((): Key<Vec>[] => {
  const llm = { x: SCREEN.w - TRACE_W + rowCenter(OPENED).x, y: PANEL_Y + rowCenter(OPENED).y };
  const result = sp(failedRow(T.clickResult - 0.1));
  const link = sp(linkButton(T.clickLink));
  const ctx = sp(ctxButton(T.clickContext - 0.1));
  return [
    at(0, { x: 700, y: 640 }),
    at(T.rowsIn + 0.3, { x: 700, y: 640 }),
    at(T.clickLlm - 0.1, llm),
    at(T.clickLlm + 0.4, llm),
    at(T.toSpan + 1.3, { x: 1000, y: 560 }),
    at(T.toTools + 0.9, { x: 1000, y: 560 }),
    at(T.clickResult - 0.1, result),
    at(T.clickResult + 0.4, result),
    at(T.toLink + 0.2, { x: 1180, y: 450 }),
    at(T.clickLink - 0.1, link),
    at(T.clickLink + 0.3, link),
    at(T.clickLink + 0.8, { x: link.x - 46, y: link.y + 34 }), // off the button, so its check mark shows
    at(T.toContext + 0.5, { x: 1180, y: 120 }),
    at(T.clickContext - 0.1, ctx),
  ];
});
const CLICKS = derived(() => [T.clickLlm, T.clickResult, T.clickLink, T.clickContext]);
const cursorOpacity = (t: number) => win(t, 0.5, 0.3, T.ctaIn, 0.01);

// ── Pieces ──────────────────────────────────────────────────────────────
function Backdrop() {
  return (
    <AbsoluteFill style={{ background: STYLE.backdrop.bg }}>
      <svg width={1920} height={1080}>
        <defs>
          <pattern id="bgdots" width={40} height={40} patternUnits="userSpaceOnUse">
            <circle cx={0.5} cy={0.5} r={1.1} fill={STYLE.backdrop.dot} />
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
  const w = spanW(t);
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
          <Shell title="traces">
            <TracesPage />
            <TracePanel t={t} x={INNER.w - TRACE_W - w} h={INNER.h} />
            {w > 0.5 && <SpanPanel t={t} x={INNER.w - w} w={w} h={INNER.h} />}
          </Shell>
          <Cursor t={t} x={cursor.x} y={cursor.y} opacity={cursorOpacity(t)} clicks={CLICKS()} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

/**
 * The last message before the end cards: the span view's "Show 7 earlier messages" alone on the end-card grey,
 * a cursor glides in and clicks it (it flips to "Hide…", as in the app). Besides that, only a very slow push-in.
 */
const CTA_W = 330;
function CtaCard({ t }: { t: number }) {
  const S = 3.2; // the button at 3.2× its in-app size
  const push = 1 + 0.035 * prog(t, T.ctaIn, T.titleIn - T.ctaIn, ease.inOut);
  const target = { x: CTA_W * 0.6, y: 22 };
  const cur = trackVec(t, [
    { t: T.ctaIn, v: { x: CTA_W + 50, y: 100 } },
    { t: T.ctaIn + 0.25, v: { x: CTA_W + 50, y: 100 } },
    { t: T.ctaClick - 0.1, v: target, ease: ease.camera },
  ]);
  const hover = t > T.ctaClick - 0.3 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: '#1a1a1a', display: 'grid', placeItems: 'center' }}>
      <div style={{ transform: `scale(${S * push})`, position: 'relative', width: CTA_W, height: 34 }}>
        <ContextCard open={t >= T.ctaClick} hover={hover} pressed={press(t, T.ctaClick)} />
        <Cursor t={t} x={cur.x} y={cur.y} opacity={win(t, T.ctaIn + 0.1, 0.25, T.titleIn, 0.01)} clicks={[T.ctaClick]} />
      </div>
    </AbsoluteFill>
  );
}

/**
 * End cards, as in the Signals launch video: hard cuts on #1a1a1a, first the docs URL (General Sans 500,
 * 52 px at 720p → 78 px here), then the Laminar logo (252.9 × 43.9 at 720p → ×1.5).
 */
function EndCards({ t }: { t: number }) {
  const logo = t >= T.titleSub;
  return (
    <AbsoluteFill style={{ background: '#1a1a1a', display: 'grid', placeItems: 'center' }}>
      {logo ? (
        <Img src={staticFile('conclusion-logo.svg')} style={{ display: 'block', width: 252.927 * 1.5, height: 43.907 * 1.5 }} />
      ) : (
        <span style={{ fontFamily: DISPLAY, fontWeight: 500, fontSize: 78, lineHeight: 'normal', letterSpacing: 0, color: '#fff' }}>laminar.sh/docs/platform/viewing-traces</span>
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
const SUB_BAND = 130; // the subtitle box's share of the frame in the subtitle cut

/**
 * 0–1: how much of the bottom band is reserved. Lines closer than 4 s share one reservation, so the
 * picture only resizes at real pauses (and at the title), with a clean ease rather than per line.
 */
function bandAt(t: number) {
  const spans: [number, number][] = [];
  for (const s of SUBTITLES) {
    const last = spans[spans.length - 1];
    if (last && s.start - last[1] < 4) last[1] = s.end;
    else spans.push([s.start, s.end]);
  }
  let v = 0;
  // a line in the first second: reserved from frame 0, so the opening shot doesn't shrink while it fades in
  for (const [a, b] of spans) v = Math.max(v, (a < 1 ? 1 : prog(t, a - 0.8, 0.7, ease.inOut)) * (1 - prog(t, b + 0.1, 0.7, ease.inOut)));
  return v;
}

/**
 * Progressive blur from `top` to the bottom edge: stacked backdrop blurs, each doubling and starting a step lower,
 * under a gradient that dims toward the bottom.
 */
// Eased scrim: a plain linear ramp starts with a sudden slope, which reads as a line at its top edge.
// Sample a smoothstep curve into many stops so the darkening starts (and ends) with zero slope.
function scrim(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const stops = Array.from({ length: 17 }, (_, i) => {
    const x = i / 16;
    const a = 0.8 * x * x * (3 - 2 * x);
    return `rgba(${r},${g},${b},${a.toFixed(3)}) ${(x * 100).toFixed(1)}%`;
  });
  return `linear-gradient(to bottom, ${stops.join(', ')})`;
}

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
      <div style={{ position: 'absolute', inset: 0, background: scrim(STYLE.text.scrim) }} />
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
      <div style={{ fontFamily: DISPLAY, fontWeight: 400, fontSize: 46, lineHeight: 1.25, letterSpacing: -0.8, color: STYLE.text.color, textAlign: 'center', textWrap: 'balance', maxWidth: 1500 }}>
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
export function SpanViewLaunch({
  subtitles = true,
  variant = 'subtitles',
  music = MUSIC.track,
  musicVolume = MUSIC.volume,
}: {
  subtitles?: boolean;
  variant?: Variant;
  music?: Music;
  musicVolume?: number;
  rev?: number;
}) {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  // The text version keeps the bottom of the frame free while a line is up; the camera fits above it.
  const band = variant === 'text' ? BAND * bandAt(t) : 0;

  return (
    <AbsoluteFill style={{ background: STYLE.backdrop.bg }}>
      {music !== 'none' && <Audio src={staticFile(`music/${music}.mp3`)} volume={musicVolume} />}
      <Backdrop />
      {/* the subtitle cut fits the camera above its subtitle box the same way, with a fixed band */}
      {t < T.ctaIn && <Screen t={t} band={variant === 'text' ? band : SUB_BAND} />}
      {/* …and whatever runs into the band is progressively blurred and dimmed, so close-ups never fight the text */}
      {band > 0.5 && t < T.ctaIn && <ProgressiveBlur top={1080 - band - 70} amount={band / BAND} />}
      {t >= T.ctaIn && t < T.titleIn && <CtaCard t={t} />}
      {t >= T.titleIn && <EndCards t={t} />}
      {subtitles && (variant === 'text' ? <OnScreenText t={t} band={BAND} /> : <Subtitles t={t} />)}
    </AbsoluteFill>
  );
}

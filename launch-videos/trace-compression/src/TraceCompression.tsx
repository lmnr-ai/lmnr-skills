import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from 'remotion';
import { DISPLAY, INTER, MONO } from './fonts';
import { ease, fitCam, FPS, press, prog, trackCam, trackVec, win, type Cam, type Key } from './lib/anim';
import { MUSIC, type Music } from './music';
import { derived, SUBTITLES, T, type Variant } from './timeline';
import { Cursor } from './ui/Cursor';
import { L, SCREEN } from './ui/theme';
import { UsagePage } from './ui/UsagePage';
import { W } from './world/parts';
import { World } from './world/Resend';

// ── UI camera (screen coordinates of the 1440×900 app) ──────────────────
const box = (b: { x0: number; y0: number; x1: number; y1: number }) => ({ x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 });
const PAGE: Cam = { x: 720, y: 450, s: 1.33 };
const CARD: Cam = { ...box(L.dataCard), s: 2.7 };
const BILL: Cam = { ...box(L.plan), s: 2.15 };

const UI_CAMERA = derived((): Key<Cam>[] => [
  { t: T.appIn, v: PAGE },
  // "20x less trace data to store.": the Data ingestion card, faint (compressed) over a thin solid base
  { t: T.toCard, v: PAGE },
  { t: T.toCard + 1.3, v: CARD, ease: ease.camera },
  // "You're billed after compression.": up to the estimated bill, where data counts only what is stored
  { t: T.toBill, v: CARD },
  { t: T.toBill + 1.2, v: BILL, ease: ease.camera },
  // "No setup. Nothing lost.": the whole page, held to the CTA
  { t: T.pullBack, v: BILL },
  { t: T.pullBack + 1.2, v: PAGE, ease: ease.camera },
]);

const uiCamera = (t: number): Cam => trackCam(t, UI_CAMERA());

// ── Pieces ──────────────────────────────────────────────────────────────
/** The dot grid behind the app window, from the moment the diagram has gone (the diagram draws its own). */
function Backdrop({ t }: { t: number }) {
  return (
    <AbsoluteFill style={{ background: W.bg }}>
      <svg width={1920} height={1080} style={{ opacity: prog(t, T.worldOut + 0.2, 0.4) }}>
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
  return (
    <AbsoluteFill style={{ opacity: prog(t, T.appIn, 0.45, ease.out) }}>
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
          <UsagePage t={t} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

/**
 * The last message before the end cards: the landing page's "Get started – free" button (cta-buttons.tsx:
 * 160 × 36, rounded-sm, primary-200, General Sans 500 14 px black) alone on the end-card grey; a cursor glides
 * in and clicks it. The only other motion is a very slow push-in.
 */
const CTA_W = 160;
const CTA_H = 36;
function CtaCard({ t }: { t: number }) {
  const S = 3.2;
  const push = 1 + 0.035 * prog(t, T.ctaIn, T.titleIn - T.ctaIn, ease.inOut);
  const target = { x: CTA_W * 0.6, y: CTA_H * 0.55 };
  const cur = trackVec(t, [
    { t: T.ctaIn, v: { x: CTA_W + 70, y: 100 } },
    { t: T.ctaIn + 0.25, v: { x: CTA_W + 70, y: 100 } },
    { t: T.ctaClick - 0.1, v: target, ease: ease.camera },
  ]);
  const hover = t > T.ctaClick - 0.3 ? 1 : 0;
  const p = press(t, T.ctaClick);
  return (
    <AbsoluteFill style={{ background: '#1a1a1a', display: 'grid', placeItems: 'center' }}>
      <div style={{ transform: `scale(${S * push})`, position: 'relative', width: CTA_W, height: CTA_H }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 4,
            background: hover ? '#c97650' : '#da875f', // primary-200, hover:primary-400
            transform: `scale(${1 - 0.05 * p})`,
          }}
        >
          <span style={{ fontFamily: DISPLAY, fontWeight: 500, fontSize: 14, color: '#000', whiteSpace: 'nowrap' }}>Get started – free</span>
        </div>
        <Cursor t={t} x={cur.x} y={cur.y} opacity={win(t, T.ctaIn + 0.1, 0.25, T.titleIn, 0.01)} clicks={[T.ctaClick]} />
      </div>
    </AbsoluteFill>
  );
}

/**
 * End cards, as in the Signals launch video: hard cuts on #1a1a1a, first "laminar.sh/pricing" (General Sans 500,
 * 52 px at 720p → 78 px here), then the Laminar logo (252.9 × 43.9 at 720p → ×1.5).
 */
function EndCards({ t }: { t: number }) {
  const logo = t >= T.titleSub;
  return (
    <AbsoluteFill style={{ background: '#1a1a1a', display: 'grid', placeItems: 'center' }}>
      {logo ? (
        <Img src={staticFile('conclusion-logo.svg')} style={{ display: 'block', width: 252.927 * 1.5, height: 43.907 * 1.5 }} />
      ) : (
        <span style={{ fontFamily: DISPLAY, fontWeight: 500, fontSize: 78, lineHeight: 'normal', letterSpacing: 0, color: '#fff' }}>laminar.sh/pricing</span>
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
const SUB_BAND = 150; // the subtitle box and its margin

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
  // a first line in the opening second: reserve the band from frame 0 so the first shot never resizes
  if (spans.length && spans[0][0] < 1) spans[0][0] = -1;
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
export function TraceCompression({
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

  // The diagram first, then the app cross-fades in over it and carries the film to the CTA.
  const showWorld = t < T.worldOut + 0.4;
  const showProduct = t >= T.appIn && t < T.ctaIn;
  // The text version keeps the bottom of the frame free while a line is up; every camera fits above it.
  const band = variant === 'text' ? BAND * bandAt(t) : 0;
  // The subtitled cut refits its cameras above the subtitle box too (no blur), so close-ups keep their bottom rows.
  const camBand = variant === 'text' ? band : SUB_BAND * bandAt(t);

  return (
    <AbsoluteFill style={{ background: W.bg }}>
      {music !== 'none' && <Audio src={staticFile(`music/${music}.mp3`)} volume={musicVolume} />}
      <Backdrop t={t} />
      {showWorld && <World t={t} band={camBand} />}
      {showProduct && <Screen t={t} band={camBand} />}
      {/* …and whatever runs into the band is progressively blurred and dimmed, so close-ups never fight the text */}
      {band > 0.5 && <ProgressiveBlur top={1080 - band - 70} amount={band / BAND} />}
      {t >= T.ctaIn && t < T.titleIn && <CtaCard t={t} />}
      {t >= T.titleIn && <EndCards t={t} />}
      {subtitles && (variant === 'text' ? <OnScreenText t={t} band={BAND} /> : <Subtitles t={t} />)}
    </AbsoluteFill>
  );
}

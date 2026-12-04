import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from 'remotion';
import { CTA_PROMPT } from './data';
import { DISPLAY, INTER, MONO } from './fonts';
import { countUp, ease, fitCam, FPS, prog, trackCam, trackVec, win, type Cam, type Key, type Vec } from './lib/anim';
import { STYLE } from './look';
import { MUSIC, type Music } from './music';
import { derived, SUBTITLES, T, type Variant } from './timeline';
import { AgentPanel, Composer, SEND } from './ui/AgentPanel';
import { AppFrame } from './ui/AppFrame';
import { clickState, Cursor } from './ui/Cursor';
import { DashboardPage, editItem, menuButton } from './ui/DashboardPage';
import { EDITOR_FRAME, EditorPage, typeButton } from './ui/EditorPage';
import { C, L, SCREEN } from './ui/theme';

// ── UI camera (screen coordinates of the 1440×900 app) ──────────────────
const hold = (t: number, v: Cam): Key<Cam> => ({ t, v });
const move = (t: number, v: Cam): Key<Cam> => ({ t, v, ease: ease.camera });
const CAM = {
  app: { x: 720, y: 450, s: 1.2 }, // the whole window
  input: { x: 1180, y: 680, s: 2.4 }, // the agent's input
  steps: { x: 1180, y: 230, s: 2.4 }, // the request and the agent's steps
  dashboard: { x: 745, y: 400, s: 1.36 }, // the charts and the agent panel together
  menu: { x: 880, y: 190, s: 2.8 }, // the line chart's "More options"
  editor: { ...EDITOR_FRAME, s: 2.3 }, // type buttons, SQL, preview
};
const UI_CAMERA = derived((): Key<Cam>[] => [
  hold(0, CAM.app),
  hold(T.pushIn, CAM.app),
  move(T.pushIn + 1.1, CAM.input),
  hold(T.clickSend + 0.25, CAM.input),
  move(T.clickSend + 1.15, CAM.steps),
  hold(T.pullBack, CAM.steps),
  move(T.pullBack + 1.0, CAM.dashboard),
  hold(T.toEdit, CAM.dashboard),
  move(T.toEdit + 0.75, CAM.menu),
  hold(T.clickEdit + 0.1, CAM.menu),
  move(T.editorIn + 0.9, CAM.editor),
]);

// ── Cursor path ─────────────────────────────────────────────────────────
const at = (t: number, v: Vec, e = ease.camera): Key<Vec> => ({ t, v, ease: e });
const CURSOR = derived((): Key<Vec>[] => {
  const park = { x: 1290, y: 700 };
  const bar = typeButton(1);
  return [
    at(0, park),
    at(T.cursorToSend, park),
    at(T.clickSend - 0.35, SEND),
    at(T.clickSend + 0.35, SEND),
    at(T.clickSend + 1.0, { x: 1300, y: 560 }),
    at(T.toEdit, { x: 760, y: 230 }),
    at(T.clickMenu - 0.1, menuButton()),
    at(T.clickMenu + 0.15, menuButton()),
    at(T.clickEdit - 0.1, editItem()),
    at(T.editorIn + 1.0, editItem()),
    at(T.clickBar - 0.15, bar),
    at(T.clickBar + 0.35, bar),
    at(T.clickBar + 1.1, { x: bar.x + 60, y: bar.y + 90 }),
  ];
});
const cursorOpacity = (t: number) => Math.max(win(t, T.cursorToSend - 0.3, 0.3, T.clickSend + 0.8, 0.3), win(t, T.toEdit - 0.1, 0.3, T.clickBar + 1.3, 0.4));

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
  const cam = fitCam(trackCam(t, UI_CAMERA()), band);
  const cursor = trackVec(t, CURSOR());
  const editor = t >= T.editorIn;
  const shown = t >= T.chartsIn ? countUp(t, T.chartsIn, T.chartGap, 4) : 0;
  const menuOpen = t >= T.clickMenu + 0.05 && t < T.editorIn;
  const menuBtn = menuOpen && t >= T.clickMenu + 0.16 ? 'hover' : clickState(t, T.clickMenu - 0.1, T.clickMenu, T.clickMenu);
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
        <div style={{ position: 'absolute', inset: 0, borderRadius: 10, overflow: 'hidden', fontFamily: INTER, boxShadow: '0 0 0 1px #2c2c2c, 0 40px 120px rgba(0,0,0,.6)' }}>
          <AppFrame
            active="Dashboards"
            page={
              editor ? (
                <EditorPage type={t >= T.clickBar ? 1 : 0} bar={clickState(t, T.clickBar - 0.15, T.clickBar, T.clickBar + 0.35)} grow={prog(t, T.clickBar + 0.05, 0.35, ease.out)} />
              ) : (
                <DashboardPage shown={shown} menuBtn={menuBtn} menuOpen={menuOpen} edit={clickState(t, T.clickEdit - 0.1, T.clickEdit, T.editorIn)} lineDraw={1} />
              )
            }
            agent={<AgentPanel t={t} send={clickState(t, T.clickSend - 0.35, T.clickSend, T.clickSend)} />}
          />
          <Cursor x={cursor.x} y={cursor.y} opacity={cursorOpacity(t)} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

/**
 * The last message before the end cards: the agent's input alone on the end-card grey, holding the request;
 * a cursor glides in and clicks send. The only motion besides that is a very slow push-in.
 */
const CTA_W = L.panelW - 16;
function CtaCard({ t }: { t: number }) {
  const S = 1.9;
  const push = 1 + 0.035 * prog(t, T.ctaIn, T.titleIn - T.ctaIn, ease.inOut);
  const send = { x: CTA_W - 1 - 8 - 14, y: 72.75 - 1 - 8 - 14 };
  const cur = trackVec(t, [
    { t: T.ctaIn, v: { x: CTA_W + 50, y: 140 } },
    { t: T.ctaIn + 0.25, v: { x: CTA_W + 50, y: 140 } },
    { t: T.ctaClick - 0.1, v: { x: send.x + 7, y: send.y + 8 }, ease: ease.camera },
  ]);
  return (
    <AbsoluteFill style={{ background: '#1a1a1a', display: 'grid', placeItems: 'center' }}>
      <div style={{ transform: `scale(${S * push})`, position: 'relative', width: CTA_W, fontFamily: INTER, WebkitFontSmoothing: 'antialiased' }}>
        {/* fill lighter than the grey around it, border darker (the in-app colours swapped) */}
        <Composer t={t} text={CTA_PROMPT} running={false} send={clickState(t, T.ctaClick - 0.15, T.ctaClick)} fill={C.s450} border={C.s350} />
        <Cursor x={cur.x} y={cur.y} opacity={win(t, T.ctaIn + 0.1, 0.25, T.titleIn, 0.01)} />
      </div>
    </AbsoluteFill>
  );
}

/**
 * End cards, as in the Signals launch video: hard cuts on #1a1a1a, first laminar.sh (General Sans 500,
 * 78 px), then the Laminar logo (252.9 × 43.9 at 720p → ×1.5).
 */
function EndCards({ t }: { t: number }) {
  const logo = t >= T.titleSub;
  return (
    <AbsoluteFill style={{ background: '#1a1a1a', display: 'grid', placeItems: 'center' }}>
      {logo ? (
        <Img src={staticFile('conclusion-logo.svg')} style={{ display: 'block', width: 252.927 * 1.5, height: 43.907 * 1.5 }} />
      ) : (
        <span style={{ fontFamily: DISPLAY, fontWeight: 500, fontSize: 78, lineHeight: 'normal', letterSpacing: 0, color: '#fff' }}>laminar.sh</span>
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
 * 0–1: how much of the bottom band is reserved. Lines closer than 4 s share one reservation, so the
 * picture only resizes at real pauses (and at the title), with a clean ease rather than per line.
 */
function bandAt(t: number) {
  const spans: [number, number][] = [];
  for (const s of SUBTITLES) {
    const last = spans[spans.length - 1];
    if (last && s.start - last[1] < 4) last[1] = s.end;
    // a line in the first second: reserve from frame 0, so the opening shot doesn't shrink while it fades in
    else spans.push([s.start < 1 ? -2 : s.start, s.end]);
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
export function DashboardsLaunch({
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
      {t < T.ctaIn && <Screen t={t} band={band} />}
      {/* …and whatever runs into the band is progressively blurred and dimmed, so close-ups never fight the text */}
      {band > 0.5 && t < T.ctaIn && <ProgressiveBlur top={1080 - band - 70} amount={band / BAND} />}
      {t >= T.ctaIn && t < T.titleIn && <CtaCard t={t} />}
      {t >= T.titleIn && <EndCards t={t} />}
      {subtitles && (variant === 'text' ? <OnScreenText t={t} band={BAND} /> : <Subtitles t={t} />)}
    </AbsoluteFill>
  );
}

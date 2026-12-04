import { INTER } from '../fonts';
import { ease, fitCam, lerp, prog, trackCam, win, type Cam, type Key } from '../lib/anim';
import { derived, MORPH, T } from '../timeline';
import { AgentVersionsPage, PAGE, scrollTo, type PageState } from '../ui/AgentVersionsPage';
import { Agents, AgentBox, AGENT_BOX, SCENE_A_C, type Rect } from './Agents';
import { W } from './parts';
import { CARD, cardRect, Prompt } from './Prompt';
import { STYLE } from './style';
import { BOX, SCENE_C_C, Versions } from './Versions';

/**
 * One world space on the 40 px dot grid. Scene A (agents from calls), B (the prompt card) and C (versions
 * and releases) share the same area and hand over by morphing; the app window sits below, for the payoff.
 */

/** The app window for the payoff (1440×900 screen), below the diagram. */
const WIN = { x: 240.5, y: 1240.5 };
const page = (x: number, y: number) => ({ x: WIN.x + x, y: WIN.y + y });

const CARD_C = { x: 960.5, y: 380.5 };
const MODELS = page(760, PAGE.details('releases') + 10);
/** Scroll that brings v3's PR link to where the models were. */
const PR_SCROLL = Math.round(PAGE.pr(0).y - (PAGE.details('releases') + 30));
const PR_LINK = page(PAGE.pr(PR_SCROLL).x, PAGE.pr(PR_SCROLL).y + 6);

/** Scale of each framing (before fitCam shrinks it above the text band). */
const S = { a: 1.2, b: 1.4, c: 1.28, chart: 1.9, models: 2.0, pr: 2.8 };

const CAMERA = derived((): Key<Cam>[] => [
  // A: the calls and their agents
  { t: T.worldStart, v: { ...SCENE_A_C, s: S.a } },
  { t: T.cardMorph, v: { ...SCENE_A_C, s: S.a } },
  // B: the support agent opens into its prompt card
  { t: T.cardMorph + 1.0, v: { ...CARD_C, s: S.b }, ease: ease.camera },
  { t: T.toV1, v: { ...CARD_C, s: S.b } },
  // C: versions on a rail, releases above
  { t: T.toV1 + 1.0, v: { ...SCENE_C_C, s: S.c }, ease: ease.camera },
  { t: T.toApp, v: { ...SCENE_C_C, s: S.c } },
  // Payoff: one move from the diagram down onto the app's chart; then v3's models and releases; the PR scrolls in
  { t: T.toApp + 1.5, v: { ...page(968, 300), s: S.chart }, ease: ease.camera },
  { t: T.modelsFocus, v: { ...page(968, 300), s: S.chart } },
  { t: T.modelsFocus + 1.1, v: { ...MODELS, s: S.models }, ease: ease.camera },
  { t: T.prScroll + 1.0, v: { ...MODELS, s: S.models } },
  // "…and the PR that changed it.": once it has scrolled in, tight on v3's PR link, held to the cut
  { t: T.prScroll + 2.1, v: { ...PR_LINK, s: S.pr }, ease: ease.camera },
]);

export const worldCamera = (t: number): Cam => trackCam(t, CAMERA());

/** Dot grid: one dot every 40px (at 40n + 0.5). */
export function DotGrid() {
  return (
    <svg style={{ position: 'absolute', left: -2400, top: -2400 }} width={7200} height={7200}>
      <defs>
        <pattern id="dots" width={40} height={40} patternUnits="userSpaceOnUse">
          <circle cx={0.5} cy={0.5} r={1.1} fill={W.dot} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
  );
}

const lerpRect = (a: Rect, b: Rect, p: number): Rect => ({ x0: lerp(a.x0, b.x0, p), y0: lerp(a.y0, b.y0, p), x1: lerp(a.x1, b.x1, p), y1: lerp(a.y1, b.y1, p) });

const PlainBox = ({ r }: { r: Rect }) => (
  <div style={{ position: 'absolute', left: r.x0, top: r.y0, width: r.x1 - r.x0, height: r.y1 - r.y0, background: STYLE.box.fill }} />
);

/** The app as it is after the product chapter: v3 open, the page scrolled down to its PR for the last line. */
const payoffState = (t: number): PageState => ({
  agentsAt: -10,
  chartAt: T.toApp + 0.3,
  versionsAt: -10,
  listGap: 0,
  expand: 1,
  scroll: scrollTo(t, T.prScroll, 0, PR_SCROLL, 1.0),
  hoverV3: 0,
  pressV3: 0,
  prHover: win(t, T.prScroll + 2.2, 0.1, T.titleIn, 0.1),
});

export function World({ t, band = 0 }: { t: number; band?: number }) {
  const cam = fitCam(worldCamera(t), band);

  // A → B: the calls leave, the support agent box grows into the prompt card.
  const leave = prog(t, T.cardMorph - 0.3, 0.5, ease.in);
  const morphB = prog(t, T.cardMorph, MORPH, ease.inOut);
  // B → C: the card shrinks into v1's box.
  const morphC = prog(t, T.toV1, MORPH, ease.inOut);

  const sceneA = t < T.cardMorph + MORPH;
  const morphingB = t >= T.cardMorph && t < T.cardMorph + MORPH;
  const sceneB = t >= T.cardMorph + MORPH && t < T.toV1;
  const morphingC = t >= T.toV1 && t < T.toV1 + MORPH;
  const sceneC = t >= T.toV1;

  return (
    <div style={{ position: 'absolute', inset: 0, background: W.bg, overflow: 'hidden', fontFamily: INTER }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: '0 0',
          transform: `translate(${960 - cam.x * cam.s}px, ${540 - cam.y * cam.s}px) scale(${cam.s})`,
        }}
      >
        <DotGrid />

        {sceneA && <Agents t={t} leave={leave} hideMain={t >= T.cardMorph} />}
        {morphingB && (
          <>
            <PlainBox r={lerpRect(AGENT_BOX[0], CARD, morphB)} />
            <div style={{ opacity: 1 - prog(t, T.cardMorph, 0.3) }}>
              <AgentBox a={0} t={t} rect={lerpRect(AGENT_BOX[0], CARD, morphB)} rows={false} />
            </div>
          </>
        )}
        {sceneB && <Prompt t={t} />}
        {morphingC && <PlainBox r={lerpRect(cardRect(T.toV1), BOX(1), morphC)} />}
        {sceneC && t < T.toApp + 1.6 && <Versions t={t} showV1={t >= T.toV1 + MORPH} />}

        {t >= T.toApp - 0.2 && (
          <div
            style={{
              position: 'absolute',
              left: WIN.x,
              top: WIN.y,
              width: 1440,
              height: 900,
              borderRadius: 12,
              overflow: 'hidden',
              boxShadow: '0 0 0 1px #2c2c2c, 0 40px 120px rgba(0,0,0,.6)',
            }}
          >
            <AgentVersionsPage t={t} s={payoffState(t)} />
          </div>
        )}
      </div>
    </div>
  );
}

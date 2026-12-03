import { INTER } from '../fonts';
import { ease, prog, trackCam, type Cam } from '../lib/anim';
import { derived, T } from '../timeline';
import { EvalPage } from '../ui/EvalPage';
import { INTER as UI_FONT } from '../fonts';
import { PR_PAGE, PrPage } from './PrPage';
import { Parity, SB_WORLD } from './Parity';
import { STYLE } from './style';
import { EvalTask, FOCUS, FOCUS_WORLD, HEAD, K, LEAVE, lerpRect, LIST_C, MORPH, OPEN, Opening, TASKS } from './Opening';
import { W } from './parts';

// ── Layout: world units; the parity scene (Parity.tsx) is placed so its sandbox agent sits on S ──
// Sandbox container from the Figma frame, in world units.
const SB_BOX = SB_WORLD;
const SB_C = { x: (SB_WORLD.x0 + SB_WORLD.x1) / 2, y: (SB_WORLD.y0 + SB_WORLD.y1) / 2 };
// Camera that reproduces the Figma frame exactly (1280×720 ×1.5).
const FRAME = { x: 965.5, y: 465.75, s: 1 };
// Below the diagram, the camera slides down to the PR, then once more to the eval runs page.
const PR_AT = { x: 960 - PR_PAGE.w / 2, y: 1120 };
const EV_AT = { x: 960 - 1440 / 2, y: PR_AT.y + PR_PAGE.h + 200 }; // the app's 1440×900 screen
const PR_C = { x: 960, y: PR_AT.y + PR_PAGE.h / 2 };
const EV_C = { x: EV_AT.x + 720, y: EV_AT.y + 450 };
/** A point on the eval page (app screen coordinates) in world coordinates. */
const ev = (x: number, y: number) => ({ x: EV_AT.x + x, y: EV_AT.y + y });

const FOCUS_C = { x: (FOCUS_WORLD.x0 + FOCUS_WORLD.x1) / 2, y: (FOCUS_WORLD.y0 + FOCUS_WORLD.y1) / 2 };

const CAMERA = derived(() => [
  // Opening: the eval tasks the agent wrote, as a list
  { t: T.worldStart, v: { x: LIST_C.x, y: LIST_C.y + 50, s: 1.0 } },
  { t: T.sandboxIn - 0.1, v: { x: LIST_C.x, y: LIST_C.y + 50, s: 1.0 } },
  // room for the task opening up
  { t: T.sandboxIn + OPEN, v: { x: LIST_C.x, y: LIST_C.y + 75, s: 0.82 }, ease: ease.inOut },
  // one task opens up while the others leave; close in on it
  { t: T.sandboxIn + OPEN + LEAVE, v: { ...FOCUS_C, s: 1.9 }, ease: ease.camera },
  { t: T.sandboxSplit, v: { ...FOCUS_C, s: 1.9 } },
  // …which morphs into the eval sandbox
  { t: T.sandboxSplit + MORPH, v: { x: SB_C.x, y: SB_C.y + 30, s: 1.32 }, ease: ease.camera },
  { t: T.parityIn, v: { x: SB_C.x, y: SB_C.y + 30, s: 1.32 } },
  { t: T.parityIn + 1.2, v: FRAME, ease: ease.camera },
  // 1. databases in the sandbox
  { t: T.dbIn, v: FRAME },
  { t: T.dbIn + 1.0, v: { x: 1340, y: 480, s: 1.55 }, ease: ease.camera },
  // 2. twins: both service rows
  { t: T.twinsIn, v: { x: 1340, y: 480, s: 1.55 } },
  { t: T.twinsIn + 1.0, v: { x: 965, y: 330, s: 1.3 }, ease: ease.camera },
  // 3. learned tool responses: both tool columns
  { t: T.toolsIn, v: { x: 965, y: 330, s: 1.3 } },
  { t: T.toolsIn + 1.0, v: { x: 1175, y: 480, s: 1.5 }, ease: ease.camera },
  { t: T.parityMatch, v: { x: 1175, y: 480, s: 1.5 } },
  { t: T.parityMatch + 0.9, v: FRAME, ease: ease.camera },
  // The PR: pan down and settle on the whole page
  { t: T.prCard, v: FRAME },
  { t: T.prCard + 1.5, v: { ...PR_C, s: 1.15 }, ease: ease.camera },
  { t: T.evalPageIn - 1.0, v: { ...PR_C, s: 1.15 } },
  // The eval runs: slide down once more, then push in on the scores (same framing the UI used)
  { t: T.evalPageIn + 0.2, v: { ...EV_C, s: 1.12 }, ease: ease.camera },
  { t: T.evalZoom, v: { ...EV_C, s: 1.12 } },
  { t: T.evalZoom + 1.4, v: { ...ev(600, 270), s: 1.6 }, ease: ease.camera },
  { t: T.evalsOut, v: { ...ev(600, 270), s: 1.6 } },
  { t: T.evalsOut + 0.8, v: { ...EV_C, s: 0.7 }, ease: ease.camera },
]);

export const worldCamera = (t: number): Cam => trackCam(t, CAMERA());

/** Dot grid: one dot every 40px (at 40n + 0.5). */
export function DotGrid() {
  return (
    <svg style={{ position: 'absolute', left: -2400, top: -2400 }} width={6720} height={5920}>
      <defs>
        <pattern id="dots" width={40} height={40} patternUnits="userSpaceOnUse">
          <circle cx={0.5} cy={0.5} r={1.1} fill={W.dot} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
  );
}

export function World({ t }: { t: number }) {
  const cam = worldCamera(t);

  const morph = prog(t, T.sandboxSplit, MORPH, ease.camera);
  const header = prog(t, T.sandboxSplit + 0.1, 0.5, ease.inOut);
  const fadeOut = 1 - prog(t, T.evalsOut + 0.2, 0.6);

  // The open task grows into the sandbox container (Parity draws it from there on); its header slides up out.
  const sb = lerpRect(FOCUS_WORLD, SB_BOX, morph);
  const focused = t >= T.sandboxSplit;
  const morphed = t >= T.sandboxSplit + MORPH;
  const task = TASKS[FOCUS];

  return (
    <div style={{ position: 'absolute', inset: 0, background: W.bg, overflow: 'hidden', fontFamily: INTER, opacity: fadeOut }}>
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

        {/* The PR the agent opened, then the eval runs, each in a rounded window below the diagram */}
        {t >= T.prCard - 0.5 && <PrPage t={t} style={{ position: 'absolute', left: PR_AT.x, top: PR_AT.y }} />}
        {t >= T.evalPageIn - 1.5 && (
          <div
            style={{
              position: 'absolute',
              left: EV_AT.x,
              top: EV_AT.y,
              width: 1440,
              height: 900,
              borderRadius: 16,
              border: '1px solid #3d444d',
              overflow: 'hidden',
              background: '#080808',
              fontFamily: UI_FONT,
            }}
          >
            <EvalPage t={t} />
          </div>
        )}
        <div style={{ position: 'absolute', inset: 0 }}>
          {/* The focus eval task, isolated, becoming the sandbox */}
          {focused && !morphed && (
            <div
              style={{
                position: 'absolute',
                left: sb.x0,
                top: sb.y0,
                width: sb.x1 - sb.x0,
                height: sb.y1 - sb.y0,
                overflow: 'hidden',
                background: morph <= 0 ? '#212121' : `color-mix(in srgb, ${STYLE.sandbox.fill} ${morph * 100}%, #212121)`,
              }}
            >
              <div style={{ position: 'absolute', left: 0, top: -HEAD * K * header, transform: `scale(${K})`, transformOrigin: '0 0' }}>
                <EvalTask r={{ x: 0, y: 0, w: (sb.x1 - sb.x0) / K, h: HEAD }} name={task} />
              </div>
            </div>
          )}

          {/* Production ⇄ sandbox parity (Figma); the sandbox container takes over from the morph */}
          <Parity t={t} />

          {/* Opening: the list of eval tasks; one opens up and the rest leave */}
          {t < T.parityIn + 0.6 && <Opening t={t} hideFocus={focused} />}
        </div>
      </div>
    </div>
  );
}

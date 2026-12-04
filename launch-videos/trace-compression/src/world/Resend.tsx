import { MessageSquare } from 'lucide-react';
import { DISPLAY, INTER } from '../fonts';
import { ease, fitCam, prog, type Cam } from '../lib/anim';
import { CALLS, MSG_LEN, NAIVE } from '../data';
import { T } from '../timeline';
import { W } from './parts';
import { STYLE } from './style';

/**
 * The one "how" beat: an agent run of 7 LLM calls, one column per call. Call k resends the k messages before
 * it plus its new one, so the columns stack into a staircase of 28 messages (the blog's figure). Then every
 * repeat fades to the app's "Compressed" opacity and only the 7 unique messages stay solid.
 *
 * Grid: dots at 40n + 0.5; a message is 3 × 1 cells, columns are 1 cell apart, edges at 40n + 20.5.
 */
const CELL = 40;
const MSG_W = 3 * CELL;
const COL_STEP = 4 * CELL;
const X0 = 420.5;
const BASE = 700.5; // bottom of every column
const DIAGRAM = { x0: X0, x1: X0 + (CALLS - 1) * COL_STEP + MSG_W, y0: BASE - CALLS * CELL, y1: BASE };

const CAMERA: Cam = { x: (DIAGRAM.x0 + DIAGRAM.x1) / 2, y: 570.5, s: 1.5 };

const STACK_GAP = 0.04; // messages within a call appear bottom-up, hard cuts
const colIn = (k: number) => T.callsIn + k * T.callGap;
const fadeAt = (k: number) => T.dedupe + 0.25 + k * 0.1;

/** How far call k's repeats have faded (0 solid → 1 compressed). */
const faded = (t: number, k: number) => prog(t, fadeAt(k), 0.4, ease.inOut);

function Message({ x, y, j }: { x: number; y: number; j: number }) {
  const S = STYLE.message;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: MSG_W, height: CELL, display: 'flex', background: S.fill, boxShadow: `inset 0 1px 0 ${S.divider}` }}>
      <div style={{ width: CELL, background: S.cell, display: 'grid', placeItems: 'center', boxShadow: `inset 0 1px 0 ${S.divider}` }}>
        <MessageSquare size={16} color={S.icon} strokeWidth={2} />
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', paddingLeft: 12 }}>
        <div style={{ width: 8 + 56 * MSG_LEN[j], height: 6, borderRadius: 3, background: S.line }} />
      </div>
    </div>
  );
}

function stored(t: number) {
  let shown = 0;
  for (let k = 0; k < CALLS; k++) for (let j = 0; j <= k; j++) if (t >= colIn(k) + j * STACK_GAP) shown++;
  if (t < T.dedupe) return shown;
  let n = NAIVE;
  for (let k = 1; k < CALLS; k++) if (faded(t, k) >= 0.5) n -= k;
  return n;
}

export function Resend({ t, band }: { t: number; band: number }) {
  const cam = fitCam(CAMERA, band);
  const L = STYLE.labels;
  const legend = prog(t, T.dedupe + 1.1, 0.4, ease.out);
  const n = stored(t);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transformOrigin: '0 0',
        transform: `translate(${960 - cam.x * cam.s}px, ${540 - cam.y * cam.s}px) scale(${cam.s})`,
        fontFamily: INTER,
      }}
    >
      {/* the counter, above the diagram */}
      <div style={{ position: 'absolute', left: DIAGRAM.x0, top: DIAGRAM.y0 - 92, fontFamily: DISPLAY, fontSize: L.size, color: L.color, whiteSpace: 'nowrap', opacity: prog(t, T.callsIn, 0.3, ease.out) }}>
        <span style={{ display: 'inline-block', minWidth: '1.2em', marginRight: 8, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{n}</span>messages stored
      </div>

      {/* "Stored" vs "Compressed", once the repeats have faded */}
      <div style={{ position: 'absolute', left: DIAGRAM.x1, top: DIAGRAM.y0 - 88, transform: `translateX(-100%) translateY(${(1 - legend) * 8}px)`, display: 'flex', gap: 24, fontSize: L.callSize, color: '#b5b5b5', opacity: legend, whiteSpace: 'nowrap' }}>
        {[
          ['Stored', 1],
          ['Compressed', STYLE.compressed.opacity],
        ].map(([label, o]) => (
          <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 14, height: 14, borderRadius: 2, background: STYLE.message.cell, opacity: o as number, outline: `1px solid ${STYLE.message.fill}` }} />
            {label}
          </span>
        ))}
      </div>

      {Array.from({ length: CALLS }, (_, k) => {
        if (t < colIn(k)) return null;
        const x = X0 + k * COL_STEP;
        const f = faded(t, k);
        return (
          <div key={k}>
            {Array.from({ length: k + 1 }, (_, j) => {
              if (t < colIn(k) + j * STACK_GAP) return null;
              const repeat = j < k;
              const o = repeat ? 1 - (1 - STYLE.compressed.opacity) * f : 1;
              return (
                <div key={j} style={{ opacity: o }}>
                  <Message x={x} y={BASE - (j + 1) * CELL} j={j} />
                </div>
              );
            })}
            <div style={{ position: 'absolute', left: x, top: BASE + 16, width: MSG_W, textAlign: 'center', fontSize: L.callSize, color: L.callColor, whiteSpace: 'nowrap' }}>
              Call {k + 1}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The diagram on the dot grid; fades out as the app fades in. */
export function World({ t, band = 0 }: { t: number; band?: number }) {
  const o = prog(t, T.worldIn, 0.4, ease.out) * (1 - prog(t, T.worldOut, 0.35, ease.inOut));
  const cam = fitCam(CAMERA, band);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs>
          <pattern
            id="dots"
            width={CELL * cam.s}
            height={CELL * cam.s}
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${960 - cam.x * cam.s} ${540 - cam.y * cam.s})`}
          >
            <circle cx={0.5 * cam.s} cy={0.5 * cam.s} r={1.1 * cam.s} fill={W.dot} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
      </svg>
      <Resend t={t} band={band} />
    </div>
  );
}

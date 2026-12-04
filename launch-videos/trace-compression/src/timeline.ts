import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * Chapters:
 *   world    0 – 7.4    dot grid: 7 LLM calls resend their history (28 messages), duplicates fade (7 stored)
 *   product  7.4 – 18.9 Usage page: Data ingestion bars (solid = counted, faint = compressed), the bill, held
 *   end     18.9 – 27.2 CTA slide ("Get started – free", one click) → "laminar.sh/pricing" → the logo
 */
export const T = {
  // ── World: why traces are big, and what Laminar keeps ─────
  worldIn: 0.0,
  callsIn: 0.35, // "Agents resend their history on every LLM call.": one column per call, messages stack up
  callGap: 0.36, // a spacing, not a moment
  dedupe: 4.25, // "Laminar stores each message once.": the repeated messages fade to "compressed", 28 → 7
  worldOut: 7.0, // the diagram fades, the app fades in

  // ── Product: Usage page ───────────────────────────────────
  appIn: 7.25,
  barsIn: 7.45, // the daily bars arrive one by one (hard cuts)
  toCard: 8.3, // "20x less trace data to store.": push into the Data ingestion card
  toBill: 11.55, // "You're billed after compression.": up to the bill's Data ingestion line
  pullBack: 15.0, // "No setup. Nothing lost.": the whole page, held

  // ── Call to action: the button alone, one click ───────────
  ctaIn: 18.9, // hard cut to "Get started – free" on its own
  ctaClick: 20.2,

  // ── End cards (hard cuts, as in the Signals video) ────────
  titleIn: 21.25, // "laminar.sh/pricing"
  titleSub: 24.2, // the Laminar logo
  end: 27.2,
};

/** Shown as on-screen text (main cut) or as subtitles (voiceover cut). */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.3, end: 3.95, text: 'Agents resend their history on every LLM call.' }, // T.callsIn: the columns stack up
  { start: 4.15, end: 7.0, text: 'Laminar stores each message once.' }, // T.dedupe: repeats fade, 28 → 7
  { start: 8.3, end: 11.35, text: '20x less trace data to store.' }, // T.toCard: the Data ingestion card, 95% compressed
  { start: 11.55, end: 14.8, text: 'You’re billed after compression.' }, // T.toBill: the bill line counts only stored bytes
  { start: 15.0, end: 18.9, text: 'No setup. Nothing lost.' }, // T.pullBack: the whole page, held until the CTA cut
];

// ── Tuned timings ───────────────────────────────────────────────────────
export type Beat = keyof typeof T;
export type Timings = { beats?: Partial<Record<Beat, number>>; subtitles?: { start: number; end: number }[] };

export const DEFAULT_T: Readonly<typeof T> = { ...T };
export const DEFAULT_SUBTITLES: readonly Subtitle[] = SUBTITLES.map((s) => ({ ...s }));

/** Overwrite beats and subtitle times in place (scenes read T / SUBTITLES at render time). */
export function applyTimings(tm: Timings) {
  Object.assign(T, DEFAULT_T, tm.beats ?? {});
  DEFAULT_SUBTITLES.forEach((d, i) => {
    const o = tm.subtitles?.[i];
    SUBTITLES[i] = { ...d, ...(o ? { start: o.start, end: o.end } : {}) };
  });
  version++;
}

/** Bumps on every applyTimings, so derived layouts know to recompute. */
export let version = 0;

/** Memoize something derived from T until the timings change. */
export function derived<V>(make: () => V): () => V {
  let v: V;
  let at = -1;
  return () => {
    if (at !== version) {
      v = make();
      at = version;
    }
    return v;
  };
}

applyTimings(tuned as Timings);

export const durationS = () => T.end;

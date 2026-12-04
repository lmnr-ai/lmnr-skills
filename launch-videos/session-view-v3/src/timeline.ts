import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * A showcase: product moments only, then end cards.
 *   product  0 – 17.3   sessions → one chat → the failed turn → its trace beside the chat → a live turn
 *   end   17.3 – 24.0   end cards: laminar.sh/docs/tracing/sessions, then the logo
 */
export const T = {
  // ── Product ───────────────────────────────────────────────
  introIn: 0,
  rowsIn: 0.3, // "Every conversation": the sessions appear one at a time (hard cut each)
  rowGap: 0.12, // a spacing, not a moment
  cursorToRow: 0.6,
  clickSession: 1.5,
  sessionIn: 1.65,
  turnsIn: 1.8, // "as one chat.": the turns appear one at a time
  turnGap: 0.12, // a spacing, not a moment
  frameTurn: 3.7, // "Spot where it went wrong.": the 2h divider and the failed turn under it
  clickZoom: 6.3, // "Open its trace": tight on the failed turn's worked row
  clickTrace: 7.7,
  pullBack: 8.0, // "right beside the chat.": the panel and the thread together
  zoomPanel: 10.4, // "See exactly what failed.": the transcript, with the failed tool call
  liveTurn: 13.2, // "New turns arrive live.": the bottom of the thread, a new turn arrives
  liveReply: 14.6,

  // ── End cards (hard cuts, as in the Signals video) ────────
  titleIn: 17.3, // "laminar.sh/docs/tracing/sessions"
  titleSub: 20.6, // the Laminar logo
  end: 24.0,
};

/** The script (script.md), one phrase per reveal. */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.3, end: 1.6, text: 'Every conversation' }, // the sessions appear
  { start: 1.8, end: 3.5, text: 'as one chat.' }, // T.turnsIn
  { start: 4.0, end: 6.1, text: 'Spot where it went wrong.' }, // T.frameTurn: the 2h 16m wait, then the turn with the error
  { start: 6.5, end: 7.9, text: 'Open its trace' }, // T.clickZoom
  { start: 8.1, end: 10.1, text: 'right beside the chat.' }, // T.pullBack
  { start: 10.6, end: 12.9, text: 'See exactly what failed.' }, // T.zoomPanel
  { start: 13.4, end: 16.6, text: 'New turns arrive live.' }, // T.liveTurn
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

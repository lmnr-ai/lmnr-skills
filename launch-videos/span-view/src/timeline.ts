import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * Chapters (showcase: product moments only, then the ending):
 *   product  0 – 17.2   trace open on the traces page → click an LLM call → its span view → a tool result →
 *                        a message link → the folded history
 *   cta   17.2 – 19.9   "Show 7 earlier messages" alone, clicked once
 *   end   19.9 – 26.9   end cards: "laminar.sh/docs/platform/viewing-traces", then the logo
 */
export const T = {
  // ── Product: open an LLM call ─────────────────────────────
  introIn: 0.0,
  rowsIn: 0.3, // "Open any LLM call": the transcript rows arrive one at a time
  rowGap: 0.1,
  clickLlm: 1.75, // the 4th gpt-4.1 call
  spanIn: 1.85, // the span panel opens beside the trace
  toSpan: 2.05, // "and see just what's new.": camera onto the span view

  // ── Product: tool calls ───────────────────────────────────
  toTools: 5.25, // "Tool calls fit on one line.": closer on the one-line tool rows
  clickResult: 8.3, // "Open one to see what failed.": get_refund_status opens

  // ── Product: link to a message ────────────────────────────
  toLink: 10.2, // "Link to any message.": the failed result's card, hovered
  clickLink: 11.55,

  // ── Product: the folded history ───────────────────────────
  toContext: 13.15, // "The full history, one click away."
  clickContext: 14.5, // Show 7 earlier messages → the earlier messages arrive one by one

  // ── Call to action: the button alone, one click ───────────
  ctaIn: 17.2, // hard cut to "Show 7 earlier messages" on its own
  ctaClick: 18.6,

  // ── End cards (hard cuts, as in the Signals video) ────────
  titleIn: 19.9, // "laminar.sh/docs/platform/viewing-traces"
  titleSub: 23.4, // the Laminar logo
  end: 26.9,
};

/** The on-screen phrases (and the subtitle cut's lines). */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.3, end: 1.9, text: 'Open any LLM call' }, // rows arrive, click the 4th gpt-4.1 call
  { start: 2.05, end: 5.0, text: "and see just what's new." }, // its span view: earlier steps folded, new input, output
  { start: 5.25, end: 7.25, text: 'Tool calls fit on one line.' }, // T.toTools
  { start: 7.45, end: 9.95, text: 'Open one to see what failed.' }, // T.clickResult
  { start: 10.2, end: 12.9, text: 'Link to any message.' }, // T.clickLink
  { start: 13.15, end: 17.2, text: 'The full history, one click away.' }, // T.clickContext; runs to the CTA cut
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

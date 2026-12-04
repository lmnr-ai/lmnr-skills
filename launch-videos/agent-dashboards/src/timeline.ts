import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * A showcase: product moments only, then the CTA slide and end cards.
 *   product  0 – 8.7     ask in the agent panel → steps → the charts land on the dashboard
 *   editor  8.7 – 14.5   open a chart: its SQL beside the preview, switch it to a bar chart
 *   end    14.5 – 23.2   CTA (the agent's input, send clicked once) → laminar.sh → logo
 */
export const T = {
  // ── Product: ask, and the dashboard builds ────────────────
  introIn: 0,
  pushIn: 0.6, // "Ask for the dashboard you want.": from the whole app into the agent's input
  typeStart: 0.9, // the request types itself out
  cursorToSend: 2.7,
  clickSend: 3.6,
  stepsStart: 3.9, // "Laminar Agent builds it.": the agent's steps, one by one
  stepGap: 0.4, // a spacing, not a moment
  pullBack: 5.6, // back out to the dashboard and the panel together
  chartsIn: 6.7, // the charts land one at a time (hard cut each)
  chartGap: 0.2, // a spacing, not a moment
  reply: 7.0, // the steps fold away, the short reply streams

  // ── Editor ────────────────────────────────────────────────
  toEdit: 8.7, // to the line chart's menu
  clickMenu: 9.5,
  clickEdit: 10.0,
  editorIn: 10.1, // "Every chart is SQL": the editor, SQL beside the preview
  clickBar: 12.3, // "you can tweak.": switch the type to Bar, the preview follows

  // ── Ending: CTA, then end cards (hard cuts) ───────────────
  ctaIn: 14.5, // the agent's input alone, its send button clicked once
  ctaClick: 15.7,
  titleIn: 17.2, // "laminar.sh"
  titleSub: 20.2, // the Laminar logo
  end: 23.2,
};

/** The script (script.md), one phrase per reveal. */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.3, end: 3.4, text: 'Ask for the dashboard you want.' }, // T.pushIn, T.typeStart
  { start: 3.9, end: 8.3, text: 'Laminar Agent builds it.' }, // T.stepsStart, through the charts landing
  { start: 10.5, end: 12.1, text: 'Every chart is SQL' }, // T.editorIn, once the camera is on the SQL
  { start: 12.3, end: 14.4, text: 'you can tweak.' }, // T.clickBar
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

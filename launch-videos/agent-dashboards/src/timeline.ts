import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * A showcase: product moments only, then the CTA slide and end cards.
 *   product  0 – 12.4    ask in the agent panel → steps → the charts land on the dashboard → the Value chart
 *   editor 11.1 – 16.9   open a chart: its SQL beside the preview, switch it to a bar chart
 *   end    16.9 – 25.6   CTA (the send button, clicked once) → laminar.sh/docs/platform/dashboards → logo
 */
export const T = {
  // ── Product: ask, and the dashboard builds ────────────────
  introIn: 0,
  pushIn: 0.6, // "Ask for the dashboard you want.": from the whole app into the agent's input
  typeStart: 0.9, // the request types itself out
  cursorToSend: 2.7,
  clickSend: 3.6,
  stepsStart: 3.9, // "Laminar Agent builds it": the agent's steps, one by one
  stepGap: 0.4, // a spacing, not a moment
  pullBack: 5.6, // back out to the dashboard and the panel together
  chartsIn: 6.7, // "chart by chart.": the charts land one at a time (hard cut each)
  chartGap: 0.2, // a spacing, not a moment
  reply: 7.0, // the steps fold away, the short reply streams
  toValue: 8.8, // "Big numbers at a glance.": into the Value chart

  // ── Editor ────────────────────────────────────────────────
  toEdit: 11.1, // to the line chart's menu
  clickMenu: 11.9,
  clickEdit: 12.4,
  editorIn: 12.5, // "Every chart is SQL": the editor, SQL beside the preview
  clickBar: 14.7, // "you can tweak.": switch the type to Bar, the preview follows

  // ── Ending: CTA, then end cards (hard cuts) ───────────────
  ctaIn: 16.9, // the agent's input alone, its send button clicked once
  ctaClick: 18.1,
  titleIn: 19.6, // "laminar.sh/docs/platform/dashboards"
  titleSub: 22.6, // the Laminar logo
  end: 25.6,
};

/** The script (script.md), one phrase per reveal. */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.3, end: 3.4, text: 'Ask for the dashboard you want.' }, // T.pushIn, T.typeStart
  { start: 3.9, end: 6.1, text: 'Laminar Agent builds it' }, // T.stepsStart
  { start: 6.4, end: 8.5, text: 'chart by chart.' }, // T.chartsIn
  { start: 8.9, end: 11.0, text: 'Big numbers at a glance.' }, // T.toValue
  { start: 12.8, end: 14.4, text: 'Every chart is SQL' }, // T.editorIn, once the camera is on the SQL
  { start: 14.6, end: 16.8, text: 'you can tweak.' }, // T.clickBar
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

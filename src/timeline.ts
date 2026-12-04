import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * Chapters:
 *   product  0 – 11.7     the Agent versions page: agents, chart, versions; open v3's diff; zoom into its dot
 *   world   11.7 – 35.9   dot grid: agents from LLM calls → stable prompt = version → v1→v2→v3 → releases
 *   payoff  35.9 – 47.4   the app again, as a window below the diagram: traffic, models + releases, the PR
 *   end     47.4 – 54.6   "laminar.sh/docs/tracing/agent-versions", then the Laminar logo (hard cuts)
 */
export const T = {
  // ── Product: the page ─────────────────────────────────────
  introIn: 0.0,
  agentsIn: 0.4, // "Laminar finds your agents": the Agents list, one by one (hard cut)
  listGap: 0.12, // a spacing, not a moment: list it in the editor's NOT_TIMES
  toChart: 2.3, // camera onto the chart and the version timeline
  chartGrow: 2.6, // "Every prompt or tool change": bars grow, coloured by version
  versionsIn: 4.6, // "is a new version.": v3, v2, v1, one by one (hard cut)
  toClick: 6.2, // tight on v3's row
  clickV3: 7.3, // "Open one"
  scrollDiff: 8.0, // "to see what changed.": scroll to the system prompt and tools diffs
  zoomDot: 10.9, // zoom into v3's dot until it is the whole frame

  // ── World ─────────────────────────────────────────────────
  irisIn: 11.7, // the frame is blank (the dot); the world fades in on it at irisIn + 0.35
  worldStart: 11.7,
  callsIn: 12.1, // "Calls with the same system prompt": six LLM calls, one by one (hard cut)
  agentsBox: 14.3, // "are one agent.": the two agents appear
  wiresDraw: 14.4, // calls wire into their agent
  cardMorph: 16.6, // the support agent opens up into its prompt card
  runsCycle: 17.8, // "Names and dates change every run": the name and date lines change per run
  varMask: 20.0, // "and are ignored.": …and drop out
  stableGlow: 21.6, // "What stays the same": stable lines and tools light up
  v1Tag: 23.1, // "is the version.": the card is v1
  toV1: 24.7, // card shrinks into the v1 box on a rail
  v2In: 26.0, // "A prompt change is v2."
  v3In: 27.8, // "A new tool is v3."
  releasesIn: 29.8, // "Each release": SHAs above the versions, one by one (hard cut)
  tracesFlow: 31.1, // "sends its traces to its version,": traces flow down
  canary: 33.6, // "even two at once.": 7d42b10 and c81f04e side by side

  // ── Payoff ────────────────────────────────────────────────
  toApp: 35.9, // one move from the diagram down to the app's chart
  modelsFocus: 39.6, // "its models and releases,"
  prScroll: 42.2, // "and the PR that changed it."

  // ── End cards (hard cuts, as in the Signals video) ────────
  titleIn: 47.4, // "laminar.sh/docs/tracing/agent-versions"
  titleSub: 51.0, // the Laminar logo
  end: 54.6,
};

/** The script (SCRIPT.md): on-screen text in the main cut, subtitles in the voiceover cut. */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.4, end: 2.2, text: 'Laminar finds your agents.' }, // T.agentsIn
  { start: 2.5, end: 4.4, text: 'Every prompt or tool change' }, // T.chartGrow
  { start: 4.6, end: 6.3, text: 'is a new version.' }, // T.versionsIn
  { start: 6.6, end: 7.9, text: 'Open one' }, // T.clickV3
  { start: 8.1, end: 10.7, text: 'to see what changed.' }, // T.scrollDiff
  { start: 12.1, end: 14.1, text: 'Calls with the same system prompt' }, // T.callsIn
  { start: 14.3, end: 16.3, text: 'are one agent.' }, // T.agentsBox
  { start: 17.7, end: 19.8, text: 'Names and dates change every run' }, // T.runsCycle
  { start: 20.0, end: 21.4, text: 'and are ignored.' }, // T.varMask
  { start: 21.6, end: 22.9, text: 'What stays the same' }, // T.stableGlow
  { start: 23.1, end: 24.6, text: 'is the version.' }, // T.v1Tag
  { start: 26.0, end: 27.6, text: 'A prompt change is v2.' }, // T.v2In
  { start: 27.8, end: 29.5, text: 'A new tool is v3.' }, // T.v3In
  { start: 29.8, end: 30.9, text: 'Each release' }, // T.releasesIn
  { start: 31.1, end: 33.4, text: 'sends its traces to its version,' }, // T.tracesFlow
  { start: 33.6, end: 35.7, text: 'even two at once.' }, // T.canary
  { start: 37.0, end: 39.4, text: 'See the traffic per version,' }, // the chart, as the camera lands on it
  { start: 39.6, end: 42.0, text: 'its models and releases,' }, // T.modelsFocus
  { start: 42.2, end: 47.4, text: 'and the PR that changed it.' }, // T.prScroll, held to the cut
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

/** Seconds a box takes to morph into the next scene's container (agent → prompt card, card → v1). */
export const MORPH = 0.7;

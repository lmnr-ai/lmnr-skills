import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * Chapters:
 *   product  0 – 17.0     the Agent versions page: agents, chart, versions; open v3's diff; dive into its dot
 *   world   17.0 – 50.6   dot grid: agents from LLM calls → stable prompt = version → v1→v2→v3 → releases
 *   payoff  50.6 – 66.4   the app again, as a window in the world: traffic, models + releases, the PR
 *   title   66.4 – 73.4   "Agent Versions" / "on Laminar"
 */
export const T = {
  // ── Product: the page ─────────────────────────────────────
  introIn: 0.0,
  agentsIn: 0.5, // "Laminar finds the agents…": the Agents list fills in
  framePage: 1.2,
  chartGrow: 4.6, // "Each change…": bars grow, coloured by version
  versionsIn: 5.4, // v3, v2, v1 rows
  rowGap: 0.18, // a spacing, not a moment: list it in the editor's NOT_TIMES
  cursorIn: 8.4,
  clickV3: 9.8, // "Open a version…"
  scrollDiff: 10.6, // scroll down to the system prompt diff
  toolsFocus: 13.0, // the tools diff: + escalate_to_human
  zoomDot: 15.4, // dive into v3's dot
  irisIn: 17.0,

  // ── World ─────────────────────────────────────────────────
  worldStart: 17.0,
  callsIn: 17.9, // "Calls that open with the same system prompt…": six LLM calls
  agentsBox: 19.4, // the two agents appear
  wiresDraw: 19.9, // calls wire into their agent
  cardMorph: 23.4, // the support agent opens up into its prompt card
  runsCycle: 24.9, // "Text that changes per request…": name and date change per run
  varMask: 27.4, // …and drop out
  stableGlow: 29.0, // "The prompt and tools that stay the same…"
  v1Tag: 30.4, // …"are the version": the card is v1
  toV1: 33.6, // card shrinks into the v1 box on a rail
  v2In: 35.4, // "Change either one…": prompt line added → v2
  v3In: 37.2, // tool added → v3
  releasesIn: 40.0, // "Attach a release…": SHAs above the versions
  tracesFlow: 41.4, // traces flow down from each release
  canary: 45.4, // "Even when two releases run side by side"

  // ── Payoff ────────────────────────────────────────────────
  toApp: 50.6, // pan down to the app window
  chartFocus: 51.8, // "See how much traffic each version served,"
  modelsFocus: 55.6, // "which models and releases it ran on,"
  prScroll: 59.4, // "and the pull request that changed it."
  appOut: 65.6,

  // ── Title ─────────────────────────────────────────────────
  titleIn: 66.4,
  titleSub: 67.8,
  end: 73.4,
};

/** The script (SCRIPT.md), shown as subtitles until the voiceover lands. */
export type Subtitle = { start: number; end: number; text: string };
export const SUBTITLES: Subtitle[] = [
  { start: 0.5, end: 4.2, text: 'Laminar finds the agents in your traces.' },
  { start: 4.5, end: 9.2, text: 'Each change to a prompt or tool becomes a new version.' },
  { start: 9.5, end: 14.8, text: 'Open a version to see exactly what changed.' },
  { start: 17.6, end: 23.0, text: 'Calls that open with the same system prompt form one agent.' },
  { start: 24.3, end: 28.6, text: 'Text that changes per request, like names and dates, is ignored.' },
  { start: 28.9, end: 33.3, text: 'The prompt and tools that stay the same are the version.' },
  { start: 33.6, end: 39.6, text: 'Change either one, and the agent gets a new version.' },
  { start: 39.9, end: 45.0, text: 'Attach a release, and each trace maps to the exact commit.' },
  { start: 45.3, end: 49.8, text: 'Even when two releases run side by side.' },
  { start: 51.6, end: 55.2, text: 'See how much traffic each version served,' },
  { start: 55.5, end: 59.0, text: 'which models and releases it ran on,' },
  { start: 59.3, end: 64.8, text: 'and the pull request that changed it.' },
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

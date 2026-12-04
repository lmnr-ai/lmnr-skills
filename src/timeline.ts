import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * Chapters:
 *   product  0 – 18.2   light UI "screen recording": cluster report → Fix → agent panel
 *   world   18.2 – 61.0   dark-grid visualization: sandboxes, production parity, PR
 *   evals   61.0 – 74.0     back to the UI: agent's PR message → eval runs page
 *   title   74.0 – 81.0     "Auto-evals" / "on Laminar"
 */
export const T = {
  // ── Product: cluster report ───────────────────────────────
  introIn: 0.0,
  clustersIn: 0.4, // "Laminar detects issues…": the clusters appear one at a time (hard cut each)
  clusterGap: 0.12,
  cursorToCluster: 0.8,
  clickCluster: 1.4,
  reportIn: 1.55,
  chartGrow: 1.9,
  zoomReport: 3.3, // push in on "what went wrong"
  highlightCause: 4.3,
  pullBack: 6.6,

  // ── Product: Fix with evals ───────────────────────────────
  clickFixEvals: 7.6,
  panelIn: 7.7,
  promptIn: 8.0,
  stepsStart: 8.4,
  stepGap: 0.2,
  agentText: 10.4,
  sandboxStep: 11.3,
  zoomSpinner: 11.5,

  // ── World ─────────────────────────────────────────────────
  irisIn: 12.3, // spinner match-cut into the dark grid
  worldStart: 12.3,
  evalsWrite: 12.7, // "…and writes evals": the eval tasks appear as a list, one per eval file in the PR
  sandboxIn: 15.9, // "Each eval task runs…": one task opens up, the others leave
  sandboxSplit: 17.3, // …and it morphs into the eval sandbox

  parityIn: 18.8, // production vs sandbox
  parityQuestion: 20.0,

  dbIn: 21.8, // 1. self-hosted services
  seedPour: 22.6,

  twinsIn: 25.6, // 2. twins
  twinsMove: 26.4,

  toolsIn: 29.4, // 3. learned tool responses
  toolsLearn: 30.0,
  toolsReplay: 31.4,
  parityMatch: 32.8,

  evalsRed: 33.4, // the fix, proven
  fixApplied: 33.8,
  evalsGreen: 34.0,
  prCard: 34.0,
  prEvals: 35.0, // "The eval cases…": evals/ and fixtures/ fill the file tree line by line
  prFix: 36.6, // "…and the fix…": src/ files and the diff, line by line
  prChrome: 38.0, // "…are in a PR": repo header, title and tabs slide down from the top

  irisOut: 39.0, // PR card lands back in the agent panel

  // ── Evals UI ──────────────────────────────────────────────
  uiReturn: 39.0,
  prMessage: 39.0,
  clickEvalLink: 41.0,
  evalPageIn: 41.2,
  evalBars: 41.7,
  evalRows: 42.2,
  evalZoom: 43.4,
  evalsOut: 48.4,

  // ── End cards (hard cuts, as in the Signals video) ────────
  titleIn: 48.8, // "laminar.sh/evals"
  titleSub: 52.4, // the Laminar logo
  end: 56.0,
};

/** Script lines from LAM-2617, shown as subtitles until the voiceover lands. */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.3, end: 3.0, text: 'Laminar detects issues in your agent traces.' },
  { start: 3.2, end: 6.3, text: 'See what went wrong and why.' },
  { start: 8.3, end: 10.9, text: 'Laminar makes a fix' }, // over the agent's fix steps → "Fix complete."
  { start: 12.6, end: 15.6, text: 'and writes evals.' }, // as the eval tasks appear (T.evalsWrite)
  { start: 15.8, end: 18.6, text: 'Each eval task runs in an isolated sandbox.' },
  { start: 18.8, end: 21.6, text: 'Laminar makes the sandbox match production.' },
  { start: 21.8, end: 25.3, text: 'Postgres and ClickHouse run in the sandbox with seed data.' },
  { start: 25.6, end: 29.1, text: 'Slack, Linear, GitHub and Gmail use twins that mock real APIs.' },
  { start: 29.4, end: 32.9, text: 'Tool calls replay responses learned from production.' },
  { start: 34.9, end: 36.4, text: 'The eval cases' }, // T.prEvals: eval files fill the tree
  { start: 36.5, end: 37.9, text: 'and the fix' }, // T.prFix: src/ files and the diff
  { start: 38.0, end: 40.6, text: 'are in a PR.' }, // T.prChrome: the PR header slides in
  { start: 41.2, end: 48.2, text: 'And the eval runs are ready on Laminar.' },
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

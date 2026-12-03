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
  cursorToCluster: 1.0,
  clickCluster: 2.0,
  reportIn: 2.15,
  chartGrow: 2.6,
  zoomReport: 4.6, // push in on "what went wrong"
  highlightCause: 6.0,
  pullBack: 9.0,

  // ── Product: Fix with evals ───────────────────────────────
  clickFixEvals: 11.4,
  panelIn: 11.5,
  promptIn: 11.9,
  stepsStart: 12.5,
  stepGap: 0.3,
  agentText: 15.3,
  sandboxStep: 17.0,
  zoomSpinner: 17.3,

  // ── World ─────────────────────────────────────────────────
  irisIn: 18.2, // spinner match-cut into the dark grid
  worldStart: 18.2,
  evalsWrite: 19.6, // "…and writes evals": the eval tasks appear as a list, one per eval file in the PR
  sandboxIn: 26.2, // "Each eval task runs…": one task opens up, the others leave
  sandboxSplit: 28.6, // …and it morphs into the eval sandbox

  parityIn: 32.0, // production vs sandbox
  parityQuestion: 33.6,

  dbIn: 36.6, // 1. self-hosted services
  seedPour: 37.8,

  twinsIn: 42.4, // 2. twins
  twinsMove: 43.6,

  toolsIn: 48.2, // 3. learned tool responses
  toolsLearn: 49.2,
  toolsReplay: 51.4,
  parityMatch: 53.6,

  evalsRed: 54.6, // the fix, proven
  fixApplied: 56.0,
  evalsGreen: 56.4,
  prCard: 57.8,
  prEvals: 58.6, // "The eval cases…": evals/ and fixtures/ fill the file tree line by line
  prFix: 59.8, // "…and the fix…": src/ files and the diff, line by line
  prChrome: 61.0, // "…are in a PR": repo header, title and tabs slide down from the top

  irisOut: 60.6, // PR card lands back in the agent panel

  // ── Evals UI ──────────────────────────────────────────────
  uiReturn: 61.0,
  prMessage: 61.0,
  clickEvalLink: 65.0,
  evalPageIn: 65.2,
  evalBars: 65.8,
  evalRows: 66.4,
  evalZoom: 68.2,
  evalsOut: 73.6,

  // ── Title ─────────────────────────────────────────────────
  titleIn: 74.0,
  titleSub: 75.6,
  end: 81.0,
};

/** Script lines from LAM-2617, shown as subtitles until the voiceover lands. */
export type Subtitle = { start: number; end: number; text: string };
export const SUBTITLES: Subtitle[] = [
  { start: 0.5, end: 4.4, text: 'Laminar detects issues in your agent traces.' },
  { start: 4.7, end: 9.0, text: 'See what went wrong and why.' },
  { start: 18.6, end: 25.6, text: 'Laminar Agent makes a fix and writes evals.' },
  { start: 25.9, end: 31.6, text: 'Each eval task runs in an isolated sandbox.' },
  {
    start: 32.0,
    end: 36.3,
    text: 'Laminar Agent has a few ways to ensure the agent in the sandbox is identical to your production agent.',
  },
  {
    start: 36.6,
    end: 42.1,
    text: 'Self-hostable services like Postgres and ClickHouse run in the sandbox with seed data.',
  },
  {
    start: 42.4,
    end: 47.9,
    text: 'Common services like Slack, Linear, GitHub and Gmail use twins to mock real APIs.',
  },
  {
    start: 48.2,
    end: 54.2,
    text: 'Tool calls return mocked responses learned from real production data.',
  },
  { start: 57.6, end: 64.4, text: 'The eval cases and the fix are in a PR.' },
  { start: 64.8, end: 73.4, text: 'And the eval runs will be ready to view on Laminar.' },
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

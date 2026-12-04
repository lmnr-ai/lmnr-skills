import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * Chapters:
 *   product   0 – 12.65   UI "screen recording": clusters → report → Fix and create evals → zoom into the button
 *   world 12.65 – 49.2    dark grid: eval tasks, sandbox, production parity, PR, eval runs page
 *   end   49.2 – 56.4     end cards: "laminar.sh/evals", then the logo
 */
export const T = {
  // ── Product: cluster report ───────────────────────────────
  introIn: 0.0,
  clustersIn: 0.4, // "Laminar detects issues…": the clusters appear one at a time (hard cut each), nothing selected yet
  clusterGap: 0.12,
  cursorToCluster: 2.9, // "See what went wrong and why": only now does the cursor pick a cluster
  clickCluster: 3.5,
  reportIn: 3.65,
  chartGrow: 4.0,
  zoomReport: 4.6, // slow push in on "what went wrong" (2 s move)
  highlightCause: 5.6,
  pullBack: 9.0, // the report has finished streaming

  // ── Product: Fix and create evals ─────────────────────────
  toFixBtn: 9.5, // camera moves onto the button and holds there
  clickFixEvals: 11.6, // click → zoom straight into the button until it is the whole frame

  // ── World ─────────────────────────────────────────────────
  irisIn: 12.65, // the zoom is through the button: blank frame, the dark grid fades in
  worldStart: 12.65,
  evalsWrite: 13.05, // "Laminar writes a fix and creates evals.": the eval tasks appear, one per eval file in the PR
  sandboxIn: 16.25, // "Each eval task runs…": one task opens up, the others leave
  sandboxSplit: 17.65, // …and it morphs into the eval sandbox

  parityIn: 19.15, // production vs sandbox
  parityQuestion: 20.35,

  dbIn: 22.15, // 1. self-hosted services
  seedPour: 22.95,

  twinsIn: 25.95, // 2. twins
  twinsMove: 26.75,

  toolsIn: 29.75, // 3. learned tool responses
  toolsLearn: 30.35,
  toolsReplay: 31.75,
  parityMatch: 33.15,

  evalsRed: 33.75, // the fix, proven
  fixApplied: 34.15,
  evalsGreen: 34.35,
  prCard: 34.35,
  prEvals: 35.35, // "The eval cases…": evals/ and fixtures/ fill the file tree line by line
  prFix: 36.95, // "…and the fix…": src/ files and the diff, line by line
  prChrome: 38.35, // "…are in a PR": repo header, title and tabs slide down from the top


  // ── Eval runs page (below the PR in the world) ──────────
  evalPageIn: 41.55,
  evalBars: 42.05,
  evalRows: 42.55,
  evalZoom: 43.75,
  evalsOut: 48.75,

  // ── Call to action: the button alone, one click ───────────
  ctaIn: 49.15, // hard cut to "Fix and create evals" on its own
  ctaClick: 50.55,

  // ── End cards (hard cuts, as in the Signals video) ────────
  titleIn: 51.95, // "laminar.sh/evals"
  titleSub: 55.55, // the Laminar logo
  end: 59.15,
};

/** Script lines from LAM-2617, shown as subtitles until the voiceover lands. */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.3, end: 3.0, text: 'Laminar detects issues in your agent traces.' },
  { start: 3.2, end: 9.3, text: 'See what went wrong and why.' }, // click a cluster, read the report
  { start: 12.95, end: 15.95, text: 'Laminar writes a fix and creates evals.' }, // as the eval tasks appear (T.evalsWrite)
  { start: 16.15, end: 18.95, text: 'Each eval task runs in an isolated sandbox.' },
  { start: 19.15, end: 21.95, text: 'Laminar makes the sandbox match production.' },
  { start: 22.15, end: 25.65, text: 'Postgres and ClickHouse run in the sandbox with seed data.' },
  { start: 25.95, end: 29.45, text: 'Slack, Linear, GitHub and Gmail use twins that mock real APIs.' },
  { start: 29.75, end: 33.25, text: 'Tool calls replay responses learned from production.' },
  { start: 35.25, end: 36.75, text: 'The eval cases' }, // T.prEvals: eval files fill the tree
  { start: 36.85, end: 38.25, text: 'and the fix' }, // T.prFix: src/ files and the diff
  { start: 38.35, end: 40.95, text: 'ready for your review.' }, // T.prChrome: the PR header slides in
  { start: 41.55, end: 48.55, text: 'And the eval runs are ready on Laminar.' },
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

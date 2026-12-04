import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * A showcase: product moments only, then end cards.
 *   product  0 – 17.6     the Agent versions page: agents and versions, traffic, open v3, its release, diffs, PR
 *   end     17.6 – 24.4   "laminar.sh/docs/tracing/agent-versions", then the Laminar logo (hard cuts)
 */
export const T = {
  // ── Product ───────────────────────────────────────────────
  introIn: 0.0,
  agentsIn: 0.4, // "Every agent…": the Agents list, one by one (hard cut)
  listGap: 0.12, // a spacing, not a moment: list it in the editor's NOT_TIMES
  versionsIn: 1.35, // "…and every version, in one place.": v3, v2, v1, one by one (hard cut)
  toChart: 2.9, // camera onto the chart
  chartGrow: 3.3, // "See how much traffic each version served.": bars grow, coloured by version
  toClick: 5.5, // tight on v3's row
  clickV3: 6.4, // "Open one"
  toRelease: 6.95, // "to see the release it shipped in,": v3's Models and Releases, under its row
  scrollDiff: 9.3, // "exactly what changed in the prompt": scroll to the system prompt diff
  toTools: 11.6, // "and in the tools,": the tools diff, escalate_to_human added
  toPr: 13.6, // "and the PR behind it.": v3's PR link, hovered, held to the cut
  prHover: 14.5,

  // ── End cards (hard cuts, as in the Signals video) ────────
  titleIn: 17.6, // "laminar.sh/docs/tracing/agent-versions"
  titleSub: 21.0, // the Laminar logo
  end: 24.4,
};

/** The script: on-screen text in the main cut, subtitles in the voiceover cut. */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.4, end: 2.9, text: 'Every agent and every version, in one place.' }, // T.agentsIn, T.versionsIn
  { start: 3.2, end: 5.5, text: 'See how much traffic each version served.' }, // T.chartGrow
  { start: 5.8, end: 6.9, text: 'Open one' }, // T.clickV3
  { start: 7.1, end: 9.1, text: 'to see the release it shipped in,' }, // T.toRelease
  { start: 9.4, end: 11.5, text: 'exactly what changed in the prompt' }, // T.scrollDiff
  { start: 11.7, end: 13.4, text: 'and in the tools,' }, // T.toTools
  { start: 13.7, end: 17.6, text: 'and the PR behind it.' }, // T.toPr, held to the cut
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

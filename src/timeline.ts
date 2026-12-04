import tuned from './timings.json';

/**
 * Every beat of the film, in seconds. Scenes read these, never literals.
 * Defaults live here; retimes from the DialKit editor (npm run tune) land in timings.json and override them.
 *
 * Chapters:
 *   product   0 – 10.8   UI "screen recording": sessions table → session view → zoom into the failed turn's LLM icon
 *   world  10.8 – 27.9   dark-grid diagram: a trace, traces grouped by session id, trace → turn
 *   payoff 27.9 – 40.6   back in the UI: open the failed turn's trace beside the chat, a live turn arrives
 *   end    40.6 – 47.6   end cards: laminar.sh/docs/tracing/sessions, then the logo
 */
export const T = {
  // ── Product: sessions table → session view ────────────────
  introIn: 0.0,
  rowsIn: 0.4, // "Every conversation is a session.": the sessions appear one at a time (hard cut each)
  rowGap: 0.12, // a spacing, not a moment
  cursorToRow: 1.5,
  clickSession: 2.6,
  sessionIn: 2.75,
  turnsIn: 3.0, // "Session View shows it as one chat.": the turns appear one at a time
  turnGap: 0.12, // a spacing, not a moment
  frameTurn: 5.3, // "Long pauses are marked.": the 2h divider and the failed turn under it
  zoomIcon: 10.0, // zoom into the failed turn's LLM icon (an empty speech bubble) until the frame is blank

  // ── World ─────────────────────────────────────────────────
  cut: 10.8, // the frame is blank; the world fades in on it
  spansIn: 11.2, // "Behind each turn is a trace.": the trace's spans appear one at a time
  tracesIn: 13.7, // "Traces with the same session ID": more traces, each with its session id
  groupTraces: 16.1, // "…become one session.": this session's traces line up, the others leave
  focusTrace: 18.4, // "Each trace becomes a turn:": the failed trace moves left, an empty turn appears
  mapInput: 20.6, // "the user's message,"
  mapWork: 22.5, // "the work,"
  mapReply: 24.4, // "and the reply."
  zoomTurn: 26.8, // the finished turn's card grows into the app window

  // ── Payoff: back in the UI ────────────────────────────────
  uiReturn: 27.9, // the same turn, at the same size and place, in the app
  clickZoom: 28.0, // "Open any turn's trace": tight on the worked row
  clickTrace: 29.5,
  pullBack: 29.8, // "…beside the chat.": the panel and the thread together
  zoomPanel: 32.2, // "See what failed…": the transcript, with the failed tool call
  liveTurn: 35.4, // "New turns arrive live.": the bottom of the thread, a new turn arrives
  liveReply: 37.0,

  // ── End cards (hard cuts, as in the Signals video) ────────
  titleIn: 40.6, // "laminar.sh/docs/tracing/sessions"
  titleSub: 44.1, // the Laminar logo
  end: 47.6,
};

/** The script (script.md), one phrase per reveal. */
export type Subtitle = { start: number; end: number; text: string };

/** 'subtitles': boxed subtitles for a voiceover cut. 'text': on-screen text for watching without sound. */
export type Variant = 'subtitles' | 'text';
export const SUBTITLES: Subtitle[] = [
  { start: 0.3, end: 2.5, text: 'Every conversation is a session.' }, // the sessions appear
  { start: 2.9, end: 5.3, text: 'Session View shows it as one chat.' }, // T.turnsIn
  { start: 5.6, end: 7.5, text: 'Long pauses are marked.' }, // T.frameTurn: the 2h 16m divider
  { start: 7.7, end: 9.6, text: 'Every turn shows its work.' }, // the failed turn's worked row (2 LLM, 1 tool, 1 error)
  { start: 11.2, end: 13.4, text: 'Behind each turn is a trace.' }, // T.spansIn
  { start: 13.7, end: 15.9, text: 'Traces with the same session ID' }, // T.tracesIn
  { start: 16.1, end: 18.0, text: 'become one session.' }, // T.groupTraces
  { start: 18.4, end: 20.4, text: 'Each trace becomes a turn:' }, // T.focusTrace
  { start: 20.6, end: 22.3, text: "the user's message," }, // T.mapInput
  { start: 22.5, end: 24.2, text: 'the work,' }, // T.mapWork
  { start: 24.4, end: 26.4, text: 'and the reply.' }, // T.mapReply
  { start: 28.2, end: 30.0, text: "Open any turn's trace" }, // T.clickTrace
  { start: 30.2, end: 32.0, text: 'beside the chat.' }, // T.pullBack
  { start: 32.4, end: 35.2, text: 'See what failed without leaving the chat.' }, // T.zoomPanel
  { start: 35.8, end: 39.6, text: 'New turns arrive live.' }, // T.liveTurn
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

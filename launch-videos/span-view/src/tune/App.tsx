import { Player, type PlayerRef } from '@remotion/player';
import { DialRoot, DialTimeline, useDialKit, useDialTimeline, type DialConfig, type TimelineConfig } from 'dialkit';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SpanViewLaunch } from '../SpanViewLaunch';
import { FPS } from '../lib/anim';
import { applyTimings, DEFAULT_SUBTITLES, DEFAULT_T, SUBTITLES, T, type Beat, type Timings, type Variant } from '../timeline';
import { MUSIC, TRACKS, type MusicSettings } from '../music';
import { applyStyle, STYLE, STYLE_DEFAULTS, type Style } from '../look';

/**
 * The DialKit editor: the film in a bare Remotion <Player>, scrubbed by DialKit's timeline dock.
 * Every beat in timeline.ts and every subtitle line is a clip; drag one and the film retimes live.
 * The Style panel exposes the frame's look (look.ts: backdrop, text band).
 * Save writes src/timings.json and src/style.json, which `npm run render` and Remotion Studio read.
 */

// Chapters, by the first beat of each (timeline.ts key order).
const CHAPTERS: [string, Beat][] = [
  ['Product', 'introIn'],
  ['CTA', 'ctaIn'],
  ['Cards', 'titleIn'],
];
const NOT_TIMES: Beat[] = ['rowGap']; // a spacing, not a moment

const BEAT_W = 0.25; // beats are moments; clips just need to be grabbable
const subKey = (i: number) => `${String(i + 1).padStart(2, '0')} ${DEFAULT_SUBTITLES[i].text.slice(0, 32)}…`;

function chapterOf(): Record<string, Beat[]> {
  const keys = (Object.keys(DEFAULT_T) as Beat[]).filter((k) => !NOT_TIMES.includes(k));
  const out: Record<string, Beat[]> = {};
  let cur = CHAPTERS[0][0];
  for (const k of keys) {
    const hit = CHAPTERS.find(([, first]) => first === k);
    if (hit) cur = hit[0];
    (out[cur] ??= []).push(k);
  }
  return out;
}
const GROUPS = chapterOf();

function buildConfig(): TimelineConfig {
  const cfg: TimelineConfig = { duration: T.end };
  for (const [name, keys] of Object.entries(GROUPS)) {
    cfg[name] = Object.fromEntries(keys.map((k) => [k, { at: T[k], duration: BEAT_W }]));
  }
  cfg['Subtitles'] = Object.fromEntries(SUBTITLES.map((s, i) => [subKey(i), { at: s.start, duration: +(s.end - s.start).toFixed(3) }]));
  return cfg;
}

type ClipVals = { at: number; duration: number };
type Vals = Record<string, Record<string, ClipVals>>;

/** Current dock state → Timings (only what differs from the code defaults). */
function readTimings(tl: unknown): Timings {
  const v = tl as Vals;
  const beats: Timings['beats'] = {};
  for (const [name, keys] of Object.entries(GROUPS)) {
    for (const k of keys) {
      const at = v[name]?.[k]?.at;
      if (at !== undefined && Math.abs(at - DEFAULT_T[k]) > 1e-3) beats[k] = +at.toFixed(3);
    }
  }
  const subs = DEFAULT_SUBTITLES.map((d, i) => {
    const c = v['Subtitles']?.[subKey(i)];
    return c ? { start: +c.at.toFixed(3), end: +(c.at + c.duration).toFixed(3) } : { start: d.start, end: d.end };
  });
  const subsChanged = subs.some((s, i) => Math.abs(s.start - DEFAULT_SUBTITLES[i].start) > 1e-3 || Math.abs(s.end - DEFAULT_SUBTITLES[i].end) > 1e-3);
  return { ...(Object.keys(beats).length ? { beats } : {}), ...(subsChanged ? { subtitles: subs } : {}) };
}

// ── Style dials ─────────────────────────────────────────────────────────
// Generated from STYLE_DEFAULTS, so they follow whatever look.ts holds (no per-film edits needed):
// '#rrggbb' → colour, a border word → select, boolean → toggle, number → slider around its default.
const BORDERS = ['none', 'solid', 'dashed'];
function dialFor(v: unknown): unknown {
  if (typeof v === 'string' && v.startsWith('#')) return { type: 'color' as const, default: v };
  if (typeof v === 'string' && BORDERS.includes(v)) return { type: 'select' as const, options: BORDERS, default: v };
  if (typeof v === 'number') {
    const max = v === 0 ? 10 : Math.max(1, Math.abs(v) * 4);
    const step = Number.isInteger(v) && Math.abs(v) >= 2 ? 1 : 0.05;
    return [v, Math.min(0, v), max, step] as [number, number, number, number];
  }
  return v;
}
function styleDials(): DialConfig {
  const out: Record<string, Record<string, unknown>> = {};
  for (const [group, vals] of Object.entries(STYLE)) {
    out[group] = Object.fromEntries(Object.entries(vals as Record<string, unknown>).map(([k, v]) => [k, dialFor(v)]));
  }
  return out as DialConfig;
}

/** Only what differs from the code defaults, so style.json stays small. */
function styleDiff(v: Style) {
  const out: Record<string, Record<string, unknown>> = {};
  for (const k of Object.keys(STYLE_DEFAULTS) as (keyof Style)[]) {
    for (const [f, d] of Object.entries(STYLE_DEFAULTS[k])) {
      const x = (v[k] as Record<string, unknown>)[f];
      if (x !== undefined && x !== d) (out[k] ??= {})[f] = x;
    }
  }
  return out;
}

const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};

/** Where the playhead was before the last reload. */
const START_AT = (() => {
  try {
    return Number(sessionStorage.getItem('span-view:time')) || 0;
  } catch {
    return 0;
  }
})();

export function App() {
  // Built once from code defaults + timings.json; the persist key changes whenever those do.
  const config = useMemo(buildConfig, []);
  const key = useMemo(() => `span-view:v1:${hash(JSON.stringify(config))}`, [config]);
  // The id carries the hash too: DialKit otherwise re-seeds a re-registered panel from its in-memory values,
  // so stale beats survived edits to the code defaults.
  const timeline = useDialTimeline('Auto-evals', config, { id: key, autoplay: false, persist: { key } });

  // Music: the Player is only ever seeked (DialKit owns the clock), so a plain <audio> follows the timeline instead.
  const musicCfg = useMemo(
    () => ({ track: { type: 'select' as const, options: [...TRACKS], default: MUSIC.track }, volume: [MUSIC.volume, 0, 1, 0.05] as [number, number, number, number] }),
    [],
  );
  const musicKey = useMemo(() => `span-view-music:v1:${hash(JSON.stringify(musicCfg))}`, [musicCfg]);
  const music = useDialKit('Music', musicCfg as DialConfig, { id: musicKey, persist: { key: musicKey } }) as unknown as MusicSettings;
  const styleCfg = useMemo(styleDials, []);
  const styleKey = useMemo(() => `span-view-style:v1:${hash(JSON.stringify(styleCfg))}`, [styleCfg]);
  const style = useDialKit('Style', styleCfg, { id: styleKey, persist: { key: styleKey } }) as unknown as Style;
  const styleOut = styleDiff(style);
  const styleSig = JSON.stringify(styleOut);

  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const a = (audio.current ??= new Audio());
    a.pause();
    if (music.track !== 'none') a.src = `/music/${music.track}.mp3`;
  }, [music.track]);
  useEffect(() => {
    if (audio.current) audio.current.volume = music.volume;
  }, [music.volume]);
  useEffect(() => {
    const a = audio.current;
    if (!a || music.track === 'none') return a?.pause();
    if (!timeline.playing) return a.pause();
    if (Math.abs(a.currentTime - timeline.time) > 0.15) a.currentTime = timeline.time;
    if (a.paused) void a.play().catch(() => {});
  });

  // Retime the film whenever the dock's clips move.
  const [rev, setRev] = useState(0);
  const last = useRef('');
  const timings = readTimings(timeline);
  const sig = JSON.stringify(timings);
  useEffect(() => {
    const both = sig + styleSig;
    if (both === last.current) return;
    last.current = both;
    applyTimings(timings);
    applyStyle(styleOut);
    setRev((r) => r + 1);
  });

  // DialKit owns the clock; the Player just shows that frame.
  const player = useRef<PlayerRef>(null);
  const frame = Math.min(Math.round(timeline.time * FPS), Math.round(T.end * FPS) - 1);
  useEffect(() => player.current?.seekTo(Math.max(0, frame)), [frame, rev]);
  // Keep the playhead across the reloads that every code change triggers.
  const restored = useRef(START_AT <= 0);
  useEffect(() => {
    if (restored.current) return;
    const id = setTimeout(() => {
      timeline.seek(START_AT);
      restored.current = true;
    }, 100);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!restored.current) return;
    try {
      sessionStorage.setItem('span-view:time', String(timeline.time));
    } catch {}
  }, [timeline.time]);

  const [subs, setSubs] = useState(true);
  const [variant, setVariant] = useState<Variant>(() => {
    try {
      return (sessionStorage.getItem('span-view:variant') as Variant) || 'subtitles';
    } catch {
      return 'subtitles';
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem('span-view:variant', variant);
    } catch {}
  }, [variant]);
  const [status, setStatus] = useState('');
  const save = async () => {
    setStatus('saving…');
    const [a, b] = await Promise.all([
      fetch('/__save/timings', { method: 'POST', body: sig }),
      fetch('/__save/style', { method: 'POST', body: styleSig }),
      fetch('/__save/music', { method: 'POST', body: JSON.stringify({ track: music.track, volume: music.volume }) }),
    ]);
    const nStyle = Object.values(styleOut).reduce((n, g) => n + Object.keys(g).length, 0);
    setStatus(
      a.ok && b.ok
        ? `saved ${Object.keys(timings.beats ?? {}).length} beats${timings.subtitles ? ' + subtitles' : ''}, ${nStyle} style values + music (${music.track}) → src/timings.json, src/style.json, src/music.json`
        : `save failed: ${await (a.ok ? b : a).text()}`,
    );
  };

  return (
    <>
      <main className="viewport">
        <div className="stage">
          <Player
            ref={player}
            component={SpanViewLaunch}
            inputProps={{ subtitles: subs, variant, rev, music: 'none' }}
            durationInFrames={Math.max(1, Math.round(T.end * FPS))}
            fps={FPS}
            compositionWidth={1920}
            compositionHeight={1080}
            controls={false}
            style={{ width: '100%', height: '100%' }}
            acknowledgeRemotionLicense
          />
        </div>
      </main>
      <div className="hud">
        <span className="clock">
          t = {timeline.time.toFixed(2)}s · f {frame}
        </span>
        <button onClick={() => setSubs((s) => !s)}>subtitles {subs ? 'on' : 'off'}</button>
        <button className="primary" onClick={save}>
          Save
        </button>
        <span className="status">{status}</span>
      </div>
      <label className="version">
        <span>Version</span>
        <select value={variant} onChange={(e) => setVariant(e.target.value as Variant)}>
          <option value="subtitles">Subtitles (voiceover)</option>
          <option value="text">On-screen text (no audio)</option>
        </select>
      </label>
      <DialRoot position="top-right" defaultOpen theme="dark" />
      <DialTimeline />
    </>
  );
}

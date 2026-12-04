// Score three music beds for the film, offline and deterministic, from CC samples + simple synthesis.
// Usage: node scripts/music.mjs   → public/music/{piano,strings,pulse}.mp3
//
// Samples (copied into sound-sources/ with their manifests):
//   Salamander Grand Piano (Alexander Holm, CC BY 3.0) — via Tonejs/audio
//   VS Chamber Orchestra Community Edition strings (CC0)
//
// Every track follows the same plan, keyed to the trace-compression beats (seconds, src/timeline.ts):
//   0–4.5 calls stack up · 4.5 repeats fade (accent) · riser into 7.25 the Usage page (lift, kick on)
//   8.3 Data ingestion card · 11.55 the bill · 15.0 whole page
//   CTA slide 18.9 (busy parts stop, accent on its click 20.2) · end cards 21.25 (final chord) → 27.2
import { execFileSync } from 'node:child_process';

// System ffmpeg if there is one, else the binary that ships with Remotion.
const FF = (() => {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return ['ffmpeg'];
  } catch {
    return ['npx', 'remotion', 'ffmpeg'];
  }
})();
const ff = (args, opts) => execFileSync(FF[0], [...FF.slice(1), ...args], opts);
import fs from 'node:fs';
import path from 'node:path';

const SR = 48000;
const END = 27.2;
const N = Math.ceil(END * SR);
const SRC = path.resolve('sound-sources');
const OUT = path.resolve('public/music');
fs.mkdirSync(OUT, { recursive: true });

// Cue points (from src/timeline.ts). The names are the engine's: click = the repeats fade (T.dedupe + 0.25),
// fix = the diagram fades (T.worldOut), world = the app (T.appIn), sandbox = the card (T.toCard),
// pr = the bill (T.toBill), evals = the whole page (T.pullBack). Re-run `npm run music` after any retime.
const CUE = { click: 4.5, fix: 7.0, world: 7.25, sandbox: 8.3, pr: 11.55, evals: 15.0, cta: 18.9, ctaClick: 20.2, card: 21.25, logo: 24.2 };

// ── Samples ───────────────────────────────────────────────────────────────
const cache = new Map();
function load(file) {
  if (!cache.has(file)) {
    const raw = ff(['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
    cache.set(file, new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4));
  }
  return cache.get(file);
}
const NOTE = { C: 0, Cs: 1, D: 2, Ds: 3, E: 4, F: 5, Fs: 6, G: 7, Gs: 8, A: 9, As: 10, B: 11 };
const midiOf = (name) => {
  const m = name.match(/^([A-G]s?)(\d)/);
  return 12 * (Number(m[2]) + 1) + NOTE[m[1]];
};
function bank(dir, filter = () => true) {
  return fs
    .readdirSync(path.join(SRC, dir))
    .filter((f) => f.endsWith('.mp3') && filter(f))
    .map((f) => ({ midi: midiOf(f), file: path.join(SRC, dir, f) }));
}
const PIANO = bank('salamander');
const CELLI = bank('strings/celli', (f) => f.includes('soft'));
const VIOLINS = bank('strings/violins', (f) => f.includes('soft'));
const PIZZ = bank('strings/pizz');

// ── Mix bus ──────────────────────────────────────────────────────────────
function bus() {
  return { L: new Float32Array(N), R: new Float32Array(N) };
}
/** Play the nearest sample of a bank, repitched, with a release fade at `dur`. pan -1..1 */
function sample(b, B, t, midi, gain, dur = 8, pan = 0, attack = 0.005) {
  const near = B.reduce((a, s) => (Math.abs(s.midi - midi) < Math.abs(a.midi - midi) ? s : a));
  const src = load(near.file);
  const rate = Math.pow(2, (midi - near.midi) / 12);
  const i0 = Math.round(t * SR);
  const len = Math.min(Math.floor(src.length / rate), Math.round((dur + 0.6) * SR), N - i0);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let k = 0; k < len; k++) {
    const x = k * rate;
    const j = Math.floor(x);
    if (j + 1 >= src.length) break;
    const v = src[j] + (src[j + 1] - src[j]) * (x - j);
    const ts = k / SR;
    const env = Math.min(1, ts / attack) * (ts > dur ? Math.max(0, 1 - (ts - dur) / 0.6) : 1);
    b.L[i0 + k] += v * env * gl;
    b.R[i0 + k] += v * env * gr;
  }
}
/** Synth voice: a few sine partials, exponential decay, optional slow attack. */
function synth(b, t, midi, gain, { dur = 0.3, attack = 0.004, decay = 0.25, partials = [1, 0.25, 0.08], pan = 0, detune = 0 } = {}) {
  const f = 440 * Math.pow(2, (midi - 69) / 12);
  const i0 = Math.round(t * SR);
  const len = Math.min(Math.round((dur + 1.2) * SR), N - i0);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let k = 0; k < len; k++) {
    const ts = k / SR;
    const env = Math.min(1, ts / attack) * Math.exp(-Math.max(0, ts - attack) / decay) * (ts > dur ? Math.max(0, 1 - (ts - dur) / 0.4) : 1);
    if (env < 1e-5 && ts > attack) break;
    let v = 0;
    for (let p = 0; p < partials.length; p++) v += partials[p] * Math.sin(2 * Math.PI * f * (p + 1) * (1 + detune) * ts);
    b.L[i0 + k] += v * env * gl;
    b.R[i0 + k] += v * env * gr;
  }
}
/** Soft kick: pitched-down sine thump. */
function kick(b, t, gain) {
  const i0 = Math.round(t * SR);
  let ph = 0;
  for (let k = 0; k < 0.35 * SR && i0 + k < N; k++) {
    const ts = k / SR;
    const f = 45 + 70 * Math.exp(-ts / 0.03);
    ph += (2 * Math.PI * f) / SR;
    const v = Math.sin(ph) * Math.exp(-ts / 0.12) * gain;
    b.L[i0 + k] += v;
    b.R[i0 + k] += v;
  }
}
/** Deterministic noise swell (riser) from t0 to t1, band-limited by a one-pole filter that opens. */
function riser(b, t0, t1, gain) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  let lp = 0;
  const i0 = Math.round(t0 * SR);
  const i1 = Math.min(N, Math.round(t1 * SR));
  for (let i = i0; i < i1; i++) {
    const p = (i - i0) / (i1 - i0);
    const a = 0.01 + 0.25 * p * p;
    lp += a * (rnd() - lp);
    const v = lp * gain * p * p;
    b.L[i] += v;
    b.R[i] += v * 0.9;
  }
}
/** Schroeder reverb (4 combs + 2 allpasses) mixed back in. */
function reverb(b, wet = 0.25) {
  const out = bus();
  for (const [ch, o, spread] of [
    ['L', 'L', 0],
    ['R', 'R', 23],
  ]) {
    const x = b[ch];
    const y = new Float32Array(N);
    for (const d0 of [1557, 1617, 1491, 1422]) {
      const d = d0 * 2 + spread;
      const buf = new Float32Array(d);
      let lp = 0;
      for (let i = 0; i < N; i++) {
        const k = i % d;
        const o2 = buf[k];
        lp = o2 * 0.7 + lp * 0.3;
        buf[k] = x[i] + lp * 0.84;
        y[i] += o2 * 0.25;
      }
    }
    for (const d0 of [225, 556]) {
      const d = d0 * 2 + spread;
      const buf = new Float32Array(d);
      for (let i = 0; i < N; i++) {
        const k = i % d;
        const bo = buf[k];
        const v = y[i];
        buf[k] = v + bo * 0.5;
        y[i] = bo - v * 0.5;
      }
    }
    for (let i = 0; i < N; i++) out[o][i] = x[i] + y[i] * wet;
  }
  return out;
}
function write(b, name) {
  const fade = Math.round(1.2 * SR);
  for (let i = N - fade; i < N; i++) {
    const g = (N - i) / fade;
    b.L[i] *= g;
    b.R[i] *= g;
  }
  // One fixed gain to a common loudness (keeps the build from quiet intro to full ending), then a soft limiter.
  let sq = 0;
  for (let i = 0; i < N; i++) sq += b.L[i] * b.L[i] + b.R[i] * b.R[i];
  const g = Math.pow(10, -20 / 20) / Math.sqrt(sq / (2 * N));
  const lim = (x) => (Math.abs(x) < 0.7 ? x : Math.sign(x) * (0.7 + 0.25 * Math.tanh((Math.abs(x) - 0.7) / 0.25)));
  const inter = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    inter[2 * i] = lim(b.L[i] * g);
    inter[2 * i + 1] = lim(b.R[i] * g);
  }
  const raw = path.join(OUT, `${name}.f32`);
  fs.writeFileSync(raw, Buffer.from(inter.buffer));
  ff(['-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', raw, '-ar', String(SR), '-c:a', 'libmp3lame', '-b:a', '192k', path.join(OUT, `${name}.mp3`)]);
  fs.unlinkSync(raw);
  console.log(`public/music/${name}.mp3`);
}

// ── Harmony: D major, vi–IV–I–V, one chord per bar at 90 bpm ──────────────
const BEAT = 60 / 90;
const BAR = 4 * BEAT;
const CHORDS = [
  { root: 47, tones: [59, 62, 66, 69] }, // Bm7
  { root: 43, tones: [55, 59, 62, 66] }, // Gmaj7
  { root: 50, tones: [62, 66, 69, 73] }, // Dmaj7
  { root: 45, tones: [57, 61, 64, 69] }, // A
];
const FINAL = { root: 38, tones: [62, 66, 69, 73, 76] }; // Dmaj9, on the first end card
const chordAt = (t) => CHORDS[Math.floor(t / BAR) % CHORDS.length];
/** 0..1 energy over the film. */
function energy(t) {
  if (t < CUE.click) return 0.25;
  if (t < CUE.fix) return 0.4;
  if (t < CUE.world) return 0.5;
  if (t < CUE.sandbox) return 0.6;
  if (t < CUE.pr) return 0.75;
  if (t < CUE.evals) return 0.9;
  return 1;
}
const grid = (from, to, step) => {
  const out = [];
  for (let t = Math.ceil(from / step) * step; t < to - 1e-6; t += step) out.push(+t.toFixed(4));
  return out;
};

// ── 1. Piano: gentle arpeggios that fill in as the film builds ────────────
{
  const b = bus();
  for (const t of grid(0, CUE.cta, BEAT / 2)) {
    const e = energy(t);
    const c = chordAt(t);
    const step = Math.round(t / (BEAT / 2));
    if (e < 0.5 && step % 2) continue; // quarter notes until the click, eighths after
    const n = c.tones[(step * 3) % c.tones.length] + (e >= 0.9 && step % 4 === 2 ? 12 : 0);
    sample(b, PIANO, t, n, 0.16 + 0.12 * e, 0.6, ((step % 5) - 2) * 0.15);
    if (Math.abs(t % BAR) < 1e-3 || Math.abs((t % BAR) - BAR) < 1e-3) sample(b, PIANO, t, c.root - 12, 0.3 + 0.1 * e, BAR, -0.2);
  }
  // accents on the two clicks, and a held chord through the zoom into the world
  sample(b, PIANO, CUE.click, 78, 0.22, 1.5, 0.3);
  for (const n of [62, 66, 69, 74]) sample(b, PIANO, CUE.fix, n, 0.22, 1.2, 0.1);
  // a high melody over the PR and eval runs
  const MEL = [78, 76, 74, 73, 74, 76, 78, 81];
  grid(CUE.pr, CUE.cta, BEAT * 2).forEach((t, i) => sample(b, PIANO, t, MEL[i % MEL.length], 0.24, 1.6, 0.25));
  for (const n of [FINAL.root, FINAL.root + 12, ...FINAL.tones]) sample(b, PIANO, CUE.card, n, 0.28, 7, 0);
  sample(b, PIANO, CUE.ctaClick, 81, 0.24, 1.5, 0.2); // the last click
  sample(b, PIANO, CUE.logo, 86, 0.16, 3, 0.3);
  write(reverb(b, 0.35), 'piano');
}

// ── 2. Strings: cello + violin pads, pizzicato pulse in the world ─────────
{
  const b = bus();
  for (const t of grid(0, CUE.card, BAR)) {
    const e = energy(t);
    const c = chordAt(t);
    sample(b, CELLI, t, c.root, 0.35 + 0.15 * e, BAR + 0.3, -0.3, 0.4);
    if (e >= 0.4) for (const n of c.tones.slice(0, e >= 0.75 ? 4 : 2)) sample(b, VIOLINS, t, n, 0.12 + 0.1 * e, BAR + 0.3, 0.25, 0.5);
  }
  for (const t of grid(CUE.world, CUE.cta, BEAT / 2)) {
    const c = chordAt(t);
    const step = Math.round(t / (BEAT / 2));
    sample(b, PIZZ, t, c.tones[step % c.tones.length] + 12, 0.18 + 0.12 * energy(t), 0.5, ((step % 3) - 1) * 0.4);
  }
  sample(b, PIANO, CUE.click, 78, 0.2, 1.5, 0.3);
  for (const n of [62, 66, 69, 74]) sample(b, PIANO, CUE.fix, n, 0.2, 1.2, 0.1);
  for (const n of [FINAL.root, FINAL.root + 7]) sample(b, CELLI, CUE.card, n, 0.5, 6, -0.3, 0.05);
  for (const n of FINAL.tones) sample(b, VIOLINS, CUE.card, n, 0.22, 6, 0.25, 0.05);
  for (const n of [FINAL.root + 12, ...FINAL.tones]) sample(b, PIANO, CUE.card, n, 0.2, 6, 0);
  sample(b, PIANO, CUE.ctaClick, 81, 0.22, 1.5, 0.2); // the last click
  write(reverb(b, 0.4), 'strings');
}

// ── 3. Pulse: soft synth arpeggio, sub kick from the world, riser into the zoom ──
{
  const b = bus();
  for (const t of grid(0, CUE.cta, BEAT / 4)) {
    const e = energy(t);
    const c = chordAt(t);
    const step = Math.round(t / (BEAT / 4));
    if (e < 0.5 && step % 2) continue; // eighths, then sixteenths after the click
    const n = c.tones[(step * 5) % c.tones.length] + 12;
    synth(b, t, n, 0.05 + 0.05 * e, { dur: 0.12, decay: 0.12, partials: [1, 0.35, 0.12], pan: ((step % 4) - 1.5) * 0.25 });
  }
  for (const t of grid(0, CUE.card, BAR)) {
    const c = chordAt(t);
    for (const [i, n] of [c.root, ...c.tones.slice(0, 3)].entries())
      synth(b, t, n, 0.05 + 0.03 * energy(t), { dur: BAR, attack: 0.6, decay: 9, partials: [1, 0.15], pan: i % 2 ? 0.3 : -0.3, detune: i % 2 ? 0.002 : -0.002 });
    synth(b, t, c.root - 12, 0.18, { dur: BAR - 0.1, attack: 0.02, decay: 4, partials: [1, 0.1] });
  }
  for (const t of grid(CUE.world, CUE.cta, BEAT)) kick(b, t, 0.35 + 0.25 * energy(t));
  riser(b, CUE.fix - 1.5, CUE.world, 0.5);
  synth(b, CUE.click, 81, 0.12, { dur: 0.4, decay: 0.5, partials: [1, 0.5, 0.2] });
  for (const n of [FINAL.root, FINAL.root + 12, ...FINAL.tones]) synth(b, CUE.card, n, 0.08, { dur: 6, attack: 0.01, decay: 3, partials: [1, 0.3, 0.1] });
  synth(b, CUE.ctaClick, 81, 0.12, { dur: 0.4, decay: 0.5, partials: [1, 0.5, 0.2] }); // the last click
  kick(b, CUE.card, 0.7);
  write(reverb(b, 0.3), 'pulse');
}

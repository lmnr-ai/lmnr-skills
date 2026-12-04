import { Easing } from 'remotion';

export const FPS = 30;

export type EaseFn = (x: number) => number;

export const ease = {
  linear: (x: number) => x,
  inOut: Easing.bezier(0.45, 0, 0.55, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.5, 0, 0.75, 0),
  // Camera moves: slow start, long settle.
  camera: Easing.bezier(0.65, 0, 0.2, 1),
  // Small overshoot for things popping into place.
  pop: Easing.bezier(0.34, 1.45, 0.64, 1),
};

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** 0→1 progress of a clip that starts at `start` (s) and lasts `dur` (s). */
export function prog(t: number, start: number, dur: number, fn: EaseFn = ease.inOut) {
  if (dur <= 0) return t >= start ? 1 : 0;
  return fn(clamp((t - start) / dur));
}

/** Fade in over [inStart, inStart+inDur] and out over [outStart, outStart+outDur]. */
export function win(t: number, inStart: number, inDur: number, outStart = Infinity, outDur = 0.3) {
  return prog(t, inStart, inDur, ease.out) * (1 - prog(t, outStart, outDur, ease.inOut));
}

export type Key<V> = { t: number; v: V; ease?: EaseFn };

/** Piecewise interpolation over numeric keyframes; each key's `ease` shapes the segment that ends on it. */
export function track(t: number, keys: Key<number>[]): number {
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (t <= b.t) {
      const p = (b.ease ?? ease.inOut)(clamp((t - a.t) / (b.t - a.t)));
      return lerp(a.v, b.v, p);
    }
  }
  return keys[keys.length - 1].v;
}

export type Vec = { x: number; y: number };
export type Cam = { x: number; y: number; s: number };

function trackObj<V extends Record<string, number>>(t: number, keys: Key<V>[]): V {
  const out = {} as Record<string, number>;
  for (const k of Object.keys(keys[0].v)) {
    out[k] = track(
      t,
      keys.map((key) => ({ t: key.t, v: key.v[k], ease: key.ease })),
    );
  }
  return out as V;
}

export const trackVec = (t: number, keys: Key<Vec>[]) => trackObj(t, keys);
export const trackCam = (t: number, keys: Key<Cam>[]) => trackObj(t, keys);

/** Number of items revealed so far when items appear every `gap` seconds from `start`. */
export const countUp = (t: number, start: number, gap: number, total: number) =>
  Math.max(0, Math.min(total, Math.floor((t - start) / gap) + 1));

/** Deterministic pseudo-random in [0,1). */
export function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Typewriter: the first n characters of `text` at `cps` characters per second. */
export const typed = (text: string, t: number, start: number, cps = 60) =>
  text.slice(0, Math.max(0, Math.floor((t - start) * cps)));

/** A press bump (0→1→0) centered on a click at `at`. */
export function press(t: number, at: number, dur = 0.22) {
  const x = (t - at + dur / 2) / dur;
  if (x <= 0 || x >= 1) return 0;
  return Math.sin(x * Math.PI);
}

/**
 * Fit a camera's view into the screen area above a bottom band `band` px tall (the on-screen text version):
 * the same framing, scaled by (1080 - band) / 1080, with its centre FIT_CY(band) px from the top: a little below
 * the middle of the area that is left, so the gap above the picture is as big as the gap above the text.
 */
export const FIT_CY = (band: number) => 540 - band / 4;
export function fitCam(cam: Cam, band: number): Cam {
  if (band <= 0) return cam;
  const s = cam.s * ((1080 - band) / 1080);
  return { x: cam.x, y: cam.y + (540 - FIT_CY(band)) / s, s };
}

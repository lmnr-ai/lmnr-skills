import tuned from '../style.json';

/**
 * Tunable look of the message diagram. The DialKit editor's Style panel (npm run tune) is generated from
 * these values and saves overrides to src/style.json, which the render reads.
 */
const DEFAULTS = {
  message: { fill: '#262626', cell: '#313131', icon: '#9d9d9d', line: '#5a5a5a', divider: '#141414' },
  compressed: { opacity: 0.3 }, // the app's COMPRESSED_OPACITY, so faint means the same thing in both scenes
  labels: { size: 24, color: '#e6e6e6', callSize: 18, callColor: '#7a7a7a' },
};
export type Style = typeof DEFAULTS;

export const STYLE_DEFAULTS: Readonly<Style> = structuredClone(DEFAULTS);
export const STYLE: Style = structuredClone(DEFAULTS);

/** Deep-merge overrides over the defaults, in place. */
export function applyStyle(o: Partial<{ [K in keyof Style]: Partial<Style[K]> }>) {
  for (const k of Object.keys(DEFAULTS) as (keyof Style)[]) Object.assign(STYLE[k], STYLE_DEFAULTS[k], o[k] ?? {});
}

applyStyle(tuned as Parameters<typeof applyStyle>[0]);

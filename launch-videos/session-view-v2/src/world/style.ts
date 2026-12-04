import tuned from '../style.json';

/**
 * Tunable look of the world diagram. The DialKit editor's Style panel (npm run tune) saves overrides to
 * src/style.json, which the render reads.
 */
const DEFAULTS = {
  tiles: { body: '#262626', head: '#2c2c2c', cell: '#313131', rule: '#1c1c1c', foot: '#212121', hi: '#3a3a3a' },
  session: { fill: '#191919', label: '#d6d6d6', rule: '#333333' },
  wires: { color: '#373737', width: 1, head: '#9a9a9a' },
};
export type Style = typeof DEFAULTS;

export const STYLE_DEFAULTS: Readonly<Style> = structuredClone(DEFAULTS);
export const STYLE: Style = structuredClone(DEFAULTS);

/** Deep-merge overrides over the defaults, in place. */
export function applyStyle(o: Partial<{ [K in keyof Style]: Partial<Style[K]> }>) {
  for (const k of Object.keys(DEFAULTS) as (keyof Style)[]) Object.assign(STYLE[k], STYLE_DEFAULTS[k], o[k] ?? {});
}

applyStyle(tuned as Parameters<typeof applyStyle>[0]);

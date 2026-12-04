import tuned from '../style.json';

/**
 * Tunable look of the world diagrams. The DialKit editor's Style panel (npm run tune) saves overrides
 * to src/style.json, which the render reads.
 */
const DEFAULTS = {
  box: { fill: '#1a1a1a' }, // agent boxes, the prompt card, version boxes
  wires: { color: '#373737', width: 1.25 },
  packets: { color: '#8f8f8f', length: 14 },
};
export type Style = typeof DEFAULTS;

export const STYLE_DEFAULTS: Readonly<Style> = structuredClone(DEFAULTS);
export const STYLE: Style = structuredClone(DEFAULTS);

/** Deep-merge overrides over the defaults, in place. */
export function applyStyle(o: Partial<{ [K in keyof Style]: Partial<Style[K]> }>) {
  for (const k of Object.keys(DEFAULTS) as (keyof Style)[]) Object.assign(STYLE[k], STYLE_DEFAULTS[k], o[k] ?? {});
}

applyStyle(tuned as Parameters<typeof applyStyle>[0]);

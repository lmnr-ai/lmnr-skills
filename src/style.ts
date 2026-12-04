import tuned from './style.json';

/**
 * Tunable look of the film's frame (the product screens use the app's own tokens in ui/theme.ts). The DialKit
 * editor's Style panel (npm run tune) saves overrides to src/style.json, which the render reads.
 */
const DEFAULTS = {
  backdrop: { bg: '#141414', dot: '#2e2e2e' }, // dot grid behind the app window
  endCards: { bg: '#1a1a1a' },
};
export type Style = typeof DEFAULTS;

export const STYLE_DEFAULTS: Readonly<Style> = structuredClone(DEFAULTS);
export const STYLE: Style = structuredClone(DEFAULTS);

/** Deep-merge overrides over the defaults, in place. */
export function applyStyle(o: Partial<{ [K in keyof Style]: Partial<Style[K]> }>) {
  for (const k of Object.keys(DEFAULTS) as (keyof Style)[]) Object.assign(STYLE[k], STYLE_DEFAULTS[k], o[k] ?? {});
}

applyStyle(tuned as Parameters<typeof applyStyle>[0]);

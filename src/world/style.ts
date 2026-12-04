import tuned from '../style.json';

/**
 * Tunable look of the parity diagram. Defaults match the Figma frames; the DialKit editor's
 * Style panel (npm run tune) saves overrides to src/style.json, which the render reads.
 */
export type Border = 'none' | 'solid' | 'dashed';
export type Box = { fill: string; border: Border; borderColor: string; borderWidth: number; dash: number; gap: number };

const DEFAULTS = {
  layout: { gap: 4 }, // space between blocks in a column (Figma: 2); wires re-center on their blocks
  labels: { size: 18, weight: 100, color: '#b5b5b5', top: -42, equals: false }, // top: above the boxes (they start at y -4)
  production: { fill: '#171717', border: 'none' as Border, borderColor: '#3a3a3a', borderWidth: 1, dash: 4, gap: 4 },
  sandbox: { fill: '#171717', border: 'none' as Border, borderColor: '#3a3a3a', borderWidth: 1, dash: 4, gap: 4 },
  slots: { border: 'solid' as Border, color: '#2e2e2e', width: 1, dash: 3, gap: 3 },
  wires: { color: '#373737', width: 1 },
  packets: { flowing: false, color: '#696969', length: 9, width: 1.5, speed: 1.25, count: 4, round: false },
};
export type Style = typeof DEFAULTS;

export const STYLE_DEFAULTS: Readonly<Style> = structuredClone(DEFAULTS);
export const STYLE: Style = structuredClone(DEFAULTS);

/** Deep-merge overrides over the defaults, in place. */
export function applyStyle(o: Partial<{ [K in keyof Style]: Partial<Style[K]> }>) {
  for (const k of Object.keys(DEFAULTS) as (keyof Style)[]) Object.assign(STYLE[k], STYLE_DEFAULTS[k], o[k] ?? {});
}

/** SVG stroke dash pattern for a border style. */
export const dashArray = (b: Border, dash: number, gap: number) => (b === 'dashed' ? `${dash} ${gap}` : undefined);

applyStyle(tuned as Parameters<typeof applyStyle>[0]);

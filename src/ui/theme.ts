/**
 * Laminar dark theme, resolved from lmnr-private/frontend/app/globals.css.
 * The UI is laid out on a 1440×900 "screen": the app's content card, without sidebar or browser chrome.
 */
export const C = {
  bg: '#080808', // --background (surface-200)
  s300: '#121212', // secondary / card / popover
  s350: '#171717',
  s400: '#1c1c1c',
  s450: '#212121', // --muted, default border
  s500: '#262626',
  s550: '#2c2c2c',
  s600: '#313131',
  s700: '#3c3c3c',
  fg: '#e6e6e6',
  fg2: '#b5b5b5', // secondary-foreground
  fg3: '#9d9d9d',
  muted: '#858585', // muted-foreground
  fg5: '#626262',
  fg6: '#454545',
  primary: '#d0754e',
  success: '#36d399',
  destructive: '#e25050',
  yellow: '#edc25e',
  blueText: '#75a4f0',
  e05: 'rgba(255,255,255,0.03)',
  e1: 'rgba(255,255,255,0.06)',
  e2: 'rgba(255,255,255,0.10)',
  e3: 'rgba(255,255,255,0.14)',
  e4: 'rgba(255,255,255,0.20)',
  chip: 'rgba(157,157,157,0.2)',
};

export const MONO_UI = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export const SCREEN = { w: 1440, h: 900 };
export const PANEL_W = 420;
export const PANEL_X = SCREEN.w - PANEL_W;

/** Layout before the agent panel opens (it pushes the content when it does). */
export const L = {
  header: 48,
  listW: 412, // 28.57% of the content width
  detail: { x0: 424, y0: 48, x1: 1428, y1: 888 },
  rowY0: 179,
  rowH: 50,
  fixBtn: { x: 1126, y: 72 }, // centre of the preset "Fix and create evals" button
  dialog: { x0: 432, y0: 172, w: 576, h: 556 },
};

export const rowCenter = (i: number) => ({ x: 16 + (L.listW - 32) / 2, y: L.rowY0 + i * (L.rowH + 2) + L.rowH / 2 });
export const connectBtn = { x: L.dialog.x0 + 56 + 72, y: L.dialog.y0 + 212 };
export const repoRow = { x: L.dialog.x0 + 56 + 120, y: L.dialog.y0 + 312 + 16 };
export const doneBtn = { x: L.dialog.x0 + L.dialog.w - 24 - 30, y: L.dialog.y0 + 504 + 14 };

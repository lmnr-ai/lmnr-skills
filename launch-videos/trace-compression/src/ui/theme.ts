/**
 * Laminar dark theme, resolved from lmnr/frontend/app/globals.css.
 * The UI is laid out on a 1440×900 "screen": the settings page with its own sidebar, no browser chrome.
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

/** Chart colours from globals.css (--chart-1 data, --chart-2 Signals) and the "Compressed" opacity (usage/utils.ts). */
export const DATA_COLOR = '#2f6dda';
export const SIGNALS_COLOR = '#7730e5';
export const COMPRESSED_OPACITY = 0.3;

/**
 * Settings layout (shared-settings/index.tsx): 48 px header, w-72 settings sidebar, then the section
 * in a max-w-3xl column centred in what is left, px-4. Boxes are in screen px; the camera targets them.
 */
const SIDEBAR_W = 288;
const COL_X0 = SIDEBAR_W + (SCREEN.w - SIDEBAR_W - 768) / 2 + 16; // 496
export const L = {
  header: 48,
  sidebarW: SIDEBAR_W,
  col: { x0: COL_X0, x1: COL_X0 + 736 },
  top: 56,
  plan: { x0: COL_X0, y0: 148, x1: COL_X0 + 736, y1: 476 },
  dataCard: { x0: COL_X0, y0: 508, x1: COL_X0 + 360, y1: 846 },
  signalsCard: { x0: COL_X0 + 376, y0: 508, x1: COL_X0 + 736, y1: 846 },
};

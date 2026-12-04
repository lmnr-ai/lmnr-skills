/**
 * Laminar dark theme, resolved from lmnr-private/frontend/app/globals.css.
 * The UI is laid out on a 1440×900 "screen": project sidebar, the inset content card, the bottom bar.
 */
export const C = {
  bg: '#080808', // --background (surface-200)
  sidebar: '#121212', // --color-sidebar (surface-300)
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

/** Dashboard chart palette (--chart-1..4, dark). */
export const CHART = ['#2f6dda', '#7730e5', '#31ae80', '#d64644'];

/** SQL editor tokens (--sql-*, dark) and the parameter mark (primary). */
export const SQLC = { text: '#d4d4d4', keyword: '#c586c0', string: '#ce9178', number: '#b5cea8', ident: '#9cdcfe' };

/**
 * App layout (project layout.tsx): the sidebar collapsed to its 3rem icon rail (collapsible="icon"), the content
 * card inset 8px from the top with a 28px bottom bar under it, and the agent column (420px default) as a flex
 * sibling of the page inside the card.
 */
const SIDEBAR = 48;
const CARD = { x0: SIDEBAR, y0: 8, x1: 1440, y1: 872 };
const PANEL_W = 420;
const PAGE = { x0: CARD.x0 + 1, x1: CARD.x1 - PANEL_W }; // the page column, left of the agent
const HEADER = 48;

/** react-grid-layout: 12 columns, 36px rows, 12px margins, inside the page's px-4. */
const GRID = { x0: PAGE.x0 + 16 + 12, x1: PAGE.x1 - 16 - 12, y0: CARD.y0 + HEADER + 12, row: 36, m: 12 };
const colW = (GRID.x1 - GRID.x0 - 11 * GRID.m) / 12;
const cell = (x: number, y: number, w: number, h: number) => ({
  x: GRID.x0 + x * (colW + GRID.m),
  y: GRID.y0 + y * (GRID.row + GRID.m),
  w: w * colW + (w - 1) * GRID.m,
  h: h * GRID.row + (h - 1) * GRID.m,
});

export const L = {
  sidebar: SIDEBAR,
  card: CARD,
  panelW: PANEL_W,
  panelX: CARD.x1 - PANEL_W,
  page: PAGE,
  header: HEADER,
  /** The four charts the agent adds, in the order they land. */
  charts: {
    total: cell(0, 0, 4, 6),
    perModel: cell(4, 0, 8, 6),
    byModel: cell(0, 6, 6, 7),
    traces: cell(6, 6, 6, 7),
  },
};

export type Box = { x: number; y: number; w: number; h: number };
export const centre = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

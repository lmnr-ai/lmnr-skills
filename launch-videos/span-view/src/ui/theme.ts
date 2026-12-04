/**
 * Laminar dark theme. Tokens from lmnr/frontend/app/globals.css (main), checked against computed styles of the
 * running app (dark scheme, 1512×982): see the README.
 * The UI is laid out on a 1440×900 "screen": sidebar, the inset content card, and the footer strip.
 */
export const C = {
  bg: '#080808', // --color-surface (surface-200): content card, panels
  sidebar: '#121212', // sidebar + footer strip
  s300: '#121212',
  s350: '#171717',
  s400: '#1c1c1c',
  s450: '#212121', // card border, tablist
  divider: '#262626', // panel dividers, borders inside panels
  cardBorder: '#2c2c2c', // message card border
  roleHead: '#202020', // message card role header (surface + emphasis-1)
  cardBody: '#121212', // message card body
  ctx: '#131313', // context card fill (foreground/5 over the panel)
  s550: '#2c2c2c',
  s600: '#313131',
  fg: '#e6e6e6', // foreground
  fg2: '#b5b5b5', // secondary-foreground
  muted: '#858585', // muted-foreground
  code: '#c9c9cd', // --code-span-text
  codePunct: '#8b949e', // --code-muted
  primary: '#d0754e',
  // span-type icon backgrounds (dark)
  purpleIcon: 'rgb(124,59,237)', // LLM
  yellowIcon: 'hsla(42, 93%, 46%, 0.9)', // TOOL
  redIcon: 'rgb(226,80,80)', // error status
  blueIcon: 'rgba(96,165,250,0.7)', // DEFAULT, transcript Input
  // role text colours (span-view/common.tsx ROLE_TEXT_COLORS → --{hue}-text, dark), as computed
  role: {
    system: 'rgb(152,164,179)',
    user: 'rgb(117,164,240)',
    assistant: 'rgb(164,125,232)',
    tool: 'rgb(237,194,94)',
  } as Record<string, string>,
  llmFg: 'rgb(193,122,255)', // model pill text
  llmBg: 'rgba(195,121,255,0.15)',
  tool: 'hsl(42 93% 46%)', // --tool: tools pill
  e05: 'rgba(255,255,255,0.03)', // emphasis-0.5
  e1: 'rgba(255,255,255,0.06)',
  e2: 'rgba(255,255,255,0.10)',
  e3: 'rgba(255,255,255,0.14)',
  // timeline bars
  bar: { DEFAULT: 'rgb(126,182,251)', LLM: 'rgb(155,106,241)', TOOL: 'rgb(246,178,19)', error: 'rgb(226,80,80)' },
};

export const MONO_UI = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export const SCREEN = { w: 1440, h: 900 };
export const SIDEBAR_W = 216;
export const FOOTER_H = 28;
/** The inset content card: x 216, y 8, to the right edge and the footer. */
export const CARD = { x: SIDEBAR_W, y: 8, w: SCREEN.w - SIDEBAR_W, h: SCREEN.h - 8 - FOOTER_H };
/** Panels start inside the card's top border. */
export const PANEL_Y = CARD.y + 1;

/** Trace side panel over the traces table: trace 500 (panel-layout.ts default); the span panel widened to 600. */
export const TRACE_W = 500;
export const SPAN_W = 600;

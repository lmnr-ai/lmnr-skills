/**
 * Laminar dark theme, resolved from lmnr/frontend/app/globals.css.
 * The UI is laid out on a 1440×900 "screen": the app's content card, without sidebar or browser chrome.
 */
export const C = {
  bg: '#080808', // --background (surface-200)
  s300: '#121212',
  s350: '#171717', // surface-350
  s400: '#1c1c1c',
  s450: '#212121', // --muted, --border
  s500: '#262626',
  s550: '#2c2c2c',
  s600: '#313131',
  fg: '#e6e6e6', // foreground-100
  fg2: '#b5b5b5', // secondary-foreground
  fg3: '#9d9d9d',
  muted: '#858585', // muted-foreground
  fg5: '#626262',
  primary: '#d0754e',
  // span-type / hue tokens (dark)
  purpleIcon: 'hsl(262 83% 58%)', // LLM
  yellowIcon: 'hsla(42, 93%, 46%, 0.9)', // TOOL
  redIcon: 'hsl(0 60% 50%)', // error status
  blueIcon: 'rgba(96,165,250,0.7)', // bg-blue-400/70, transcript Input
  destructiveText: 'hsl(0 72% 60%)',
  llmFg: 'hsl(272 100% 74%)', // model pill text
  e05: 'rgba(255,255,255,0.03)', // emphasis-0.5
  e1: 'rgba(255,255,255,0.06)',
  e2: 'rgba(255,255,255,0.10)',
  e3: 'rgba(255,255,255,0.14)',
};

export const MONO_UI = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export const SCREEN = { w: 1440, h: 900 };

/** TraceViewSidePanel default trace width (panel-layout.ts PANELS.trace.default). */
export const PANEL_W = 500;

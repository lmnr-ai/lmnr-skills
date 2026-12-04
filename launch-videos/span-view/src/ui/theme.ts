/**
 * Laminar dark theme, resolved from lmnr/frontend/app/globals.css (main).
 * The UI is laid out on a 1440×900 "screen": the app's content card, without sidebar or browser chrome.
 */
export const C = {
  bg: '#080808', // --color-surface (surface-200)
  card: '#0d0d0d', // ElevatedSurface offset 1 (surface-250): message cards
  s300: '#121212',
  s350: '#171717',
  s400: '#1c1c1c',
  s450: '#212121', // --border, --muted
  s500: '#262626',
  s550: '#2c2c2c',
  s600: '#313131',
  fg: '#e6e6e6', // foreground
  fg2: '#b5b5b5', // secondary-foreground
  fg3: '#9d9d9d',
  muted: '#858585', // muted-foreground
  fg5: '#626262',
  primary: '#d0754e',
  // span-type icon backgrounds (dark)
  purpleIcon: 'hsl(262 83% 58%)', // LLM
  yellowIcon: 'hsla(42, 93%, 46%, 0.9)', // TOOL
  redIcon: 'hsl(0 60% 50%)', // error status
  blueIcon: 'rgba(96,165,250,0.7)', // transcript Input
  destructiveText: 'hsl(0 72% 60%)',
  // role text colours (span-view/common.tsx ROLE_TEXT_COLORS → --{hue}-text, dark)
  role: {
    system: 'hsl(215 15% 65%)',
    user: 'hsl(217 80% 70%)',
    assistant: 'hsl(262 70% 70%)',
    tool: 'hsl(42 80% 65%)',
  } as Record<string, string>,
  llmFg: 'hsl(272 100% 74%)', // --llm-foreground: model pill
  tool: 'hsl(42 93% 46%)', // --tool: tools pill
  e05: 'rgba(255,255,255,0.03)', // emphasis-0.5
  e1: 'rgba(255,255,255,0.06)',
  e2: 'rgba(255,255,255,0.10)',
  e3: 'rgba(255,255,255,0.14)',
};

export const MONO_UI = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export const SCREEN = { w: 1440, h: 900 };

/** Trace side panel over the traces table: trace 500 (panel-layout.ts default), span widened by the user to 700. */
export const TRACE_W = 500;
export const SPAN_W = 700;

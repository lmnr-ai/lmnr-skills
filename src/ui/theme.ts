/**
 * Laminar dark theme, resolved from lmnr-private/frontend/app/globals.css, and the layout of the
 * Agent versions page on a 1440×900 "screen" (project sidebar included, no browser chrome).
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
  successText: '#34d399', // --success-text, hsl(158 64% 52%)
  destructive: '#e25050',
  e05: 'rgba(255,255,255,0.03)',
  e1: 'rgba(255,255,255,0.06)',
  e2: 'rgba(255,255,255,0.10)',
  e3: 'rgba(255,255,255,0.14)',
  border: '#212121',
};

export const SCREEN = { w: 1440, h: 900 };

/** Fixed layout, so every camera and cursor target is computable without measuring the DOM. */
export const L = {
  navW: 216, // project sidebar; the page is an inset panel right of it
  panel: { x0: 216, y0: 8, x1: 1432, y1: 892 },
  header: 48,
  agentsW: 288, // agents sidebar, w-72
  x0: 528, // content column, px-6
  x1: 1408,
  titleY: 64,
  defY: 112,
  chartY: 168,
  chartH: 248,
  versionsY: 440,
  rail: 40, // w-10 rail, then gap-3
  bodyX: 580,
};

/** Mono text: 12 px JetBrains Mono, 0.6 em per character, leading-relaxed. */
export const MONO_CH = 7.2;
export const LINE = 19.5;

/** Hard-wraps `text` at word boundaries to `cols` characters (the diff columns are fixed width). */
export function wrap(text: string, cols: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > cols && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  out.push(line);
  return out.flatMap((l) => (l.length > cols ? l.match(new RegExp(`.{1,${cols}}`, 'g'))! : [l]));
}

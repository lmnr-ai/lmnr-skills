import { continueRender, delayRender, staticFile } from 'remotion';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';

export const { fontFamily: INTER } = loadInter('normal', {
  weights: ['400', '500', '600'],
  subsets: ['latin'],
});

export const MONO = "'JetBrains Mono', ui-monospace, monospace";
export const DISPLAY = "'General Sans', Inter, sans-serif";

const LOCAL: [string, string, string][] = [
  ['JetBrains Mono', 'fonts/JetBrainsMono-Regular.woff2', '400'],
  ['General Sans', 'fonts/GeneralSans-Regular.woff2', '400'],
  ['General Sans', 'fonts/GeneralSans-Medium.woff2', '500'],
];

if (typeof document !== 'undefined') {
  const handle = delayRender('local fonts');
  Promise.all(
    LOCAL.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, { weight });
      (document.fonts as unknown as Set<FontFace>).add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
}

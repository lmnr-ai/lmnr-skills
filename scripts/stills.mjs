// Render many stills from one bundle (npm run still re-bundles per frame, ~20 s each).
// Usage: npm run stills -- out/dir 2.6 7.5 18.2 [--scale=0.5] [--comp=AgentVersionsLaunchText]
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=')[1];
const scale = Number(opt('scale', '0.5'));
const id = opt('comp', 'AgentVersionsLaunchText');
const [dir, ...times] = args.filter((a) => !a.startsWith('--'));
fs.mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id });
for (const s of times) {
  // Named by frame number, zero-padded, so a glob lists them in time order (padding the time string didn't: 7.25 vs 11.3).
  const frame = Math.round(Number(s) * 30);
  const output = path.join(dir, `f${String(frame).padStart(5, '0')}.png`);
  await renderStill({ serveUrl, composition, frame, output, scale });
  console.log(output);
}

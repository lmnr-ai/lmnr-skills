// Render stills at given seconds from one bundle: node scripts/stills.mjs out/dir 2.6 7.5 ... [--scale=0.5]
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const args = process.argv.slice(2);
const scale = Number((args.find((a) => a.startsWith('--scale=')) ?? '--scale=0.5').split('=')[1]);
const [dir, ...times] = args.filter((a) => !a.startsWith('--'));
fs.mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id: 'AgentVersionsLaunch' });
for (const s of times) {
  const frame = Math.round(Number(s) * 30);
  const output = path.join(dir, `t${s.padStart(5, '0')}.png`);
  await renderStill({ serveUrl, composition, frame, output, scale });
  console.log(output);
}

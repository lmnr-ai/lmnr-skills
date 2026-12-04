import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** POST /__save/<timings|style|music> writes the editor's edits to src/<name>.json, which the Remotion render reads. */
const saveTimings = (): Plugin => ({
  name: 'save-timings',
  configureServer(server) {
    server.middlewares.use('/__save', (req, res) => {
      const name = (req.url ?? '').replace(/^\//, '');
      if (req.method !== 'POST' || !['timings', 'style', 'music'].includes(name)) return void res.writeHead(400).end('bad request');
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        try {
          writeFileSync(resolve(__dirname, `src/${name}.json`), JSON.stringify(JSON.parse(body), null, 2) + '\n');
          res.writeHead(200).end('ok');
        } catch (e) {
          res.writeHead(400).end(String(e));
        }
      });
    });
  },
});

/**
 * Any source change reloads the editor. Hot updates don't reliably reach the scenes through the Remotion
 * Player, and the beat clips are built once from timeline.ts defaults. The editor keeps its playhead across reloads.
 */
const reloadOnTimeline = (): Plugin => ({
  name: 'reload-on-change',
  handleHotUpdate({ file, server }) {
    if (file.includes('/src/') && !file.endsWith('.css')) {
      server.ws.send({ type: 'full-reload' });
      return [];
    }
  },
});

export default defineConfig({
  plugins: [react(), saveTimings(), reloadOnTimeline()],
  // Saving must not reload the editor mid-session.
  server: { port: 3110, watch: { ignored: ['**/src/timings.json', '**/src/style.json', '**/src/music.json'] } },
});

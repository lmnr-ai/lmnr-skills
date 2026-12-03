# Example: Auto-evals launch video

The first Laminar launch film, kept as the starting point for new ones (copy this folder, then replace the content).
81 s, 1920×1080, 30 fps, Remotion. Every frame is a pure function of time.

```sh
npm i
npm run studio   # scrub in Remotion Studio
npm run tune     # DialKit editor: drag beats/subtitles, tune style, Save → src/timings.json, src/style.json
npm run render   # -> out/eval-launch.mp4
```

| Path | What |
| --- | --- |
| `src/timeline.ts` | Every beat and the subtitle cues, in seconds |
| `src/data.ts` | Fictional demo data (acme support agent, refund cluster, agent steps, PR #482) |
| `src/EvalLaunch.tsx` | Composition: UI camera + cursor, spinner zoom + iris into the world, title, subtitles |
| `src/ui/` | Laminar UI recreated from `lmnr-private/frontend`: cluster report, Fix split button, agent panel, eval runs page |
| `src/world/Opening.tsx` | Eval-task list on the 40 px grid; one task opens and morphs into the sandbox |
| `src/world/Parity.tsx` | Production vs Eval sandbox diagram (Figma), wires and packets |
| `src/world/PrPage.tsx` | GitHub PR page: eval files, then the fix, then the header slides in |
| `src/world/World.tsx` | World camera and scene placement |
| `src/tune/` | DialKit editor |

## Chapters

1. **0–18 s, product.** Cluster report → "Fix and create evals" → agent steps stream → "Fix complete." → `start_sandbox` spinner zoom.
2. **18–57 s, world.** Iris into the dot grid. 7 eval tasks appear; one opens and becomes the eval sandbox → production vs sandbox → 1. seeded databases, 2. API twins, 3. learned tool responses.
3. **57–74 s, payoff.** Pan down to the PR (eval cases, then the fix), then the eval runs page.
4. **74–81 s, title.** "Auto-evals / on Laminar".

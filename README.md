# Example: Auto-evals launch video

The first Laminar launch film, kept as the starting point for new ones (copy this folder, then replace the content).
56 s, 1920×1080, 30 fps, Remotion. Two compositions: `EvalLaunchText` (on-screen text, the main cut) and `EvalLaunch` (subtitles). Every frame is a pure function of time.

```sh
npm i
npm run studio   # scrub in Remotion Studio
npm run tune     # DialKit editor: drag beats/subtitles, tune style, Save → src/timings.json, src/style.json
npm run render:text  # -> out/eval-launch-text.mp4 (main)
npm run render       # -> out/eval-launch.mp4 (subtitles)
```

| Path | What |
| --- | --- |
| `src/timeline.ts` | Every beat and the subtitle cues, in seconds |
| `src/data.ts` | Fictional demo data (acme support agent, refund cluster, agent steps, PR #482) |
| `src/EvalLaunch.tsx` | Composition: UI camera + cursor, spinner zoom to blank, world, end cards, on-screen text band (fitCam, progressive blur) or subtitles |
| `src/ui/` | Laminar UI recreated from `lmnr-private/frontend`: cluster report, Fix split button, agent panel, eval runs page |
| `src/world/Opening.tsx` | Eval-task list on the 40 px grid; one task opens and morphs into the sandbox |
| `src/world/Parity.tsx` | Production vs Eval sandbox diagram (Figma), wires and packets |
| `src/world/PrPage.tsx` | GitHub PR page: eval files, then the fix, then the header slides in |
| `src/world/World.tsx` | World camera and scene placement |
| `src/tune/` | DialKit editor |

## Chapters

1. **0–12 s, product.** Clusters appear one by one → cluster report → tight zoom on "Fix and create evals" → agent steps → "Fix complete." → zoom into the `start_sandbox` spinner until the frame is blank.
2. **12–34 s, world.** 7 eval tasks appear; one opens and becomes the eval sandbox → production vs sandbox → seeded databases, API twins, learned tool responses.
3. **34–48 s, payoff.** The PR (eval cases, the fix, then its header), then the eval runs page, held.
4. **48–56 s, end cards.** "laminar.sh/evals", then the Laminar logo.

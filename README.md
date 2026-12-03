# Agent Versions launch video

Laminar launch film for Agent Versions (LAM-2643), made with the `launch-video` skill from its `example/` (Auto-evals).
73.4 s, 1920×1080, 30 fps, Remotion. Every frame is a pure function of time.

```sh
npm i
npm run studio   # scrub in Remotion Studio
npm run tune     # DialKit editor: drag beats/subtitles, tune style, Save → src/timings.json, src/style.json
npm run stills -- out/stills 2.8 12.5 43.0   # stills at those seconds, from one bundle (--scale=1 for full size)
npm run render   # -> out/agent-versions-launch.mp4
```

The script, line by line with its visual, is in `SCRIPT.md`.

| Path | What |
| --- | --- |
| `src/timeline.ts` | Every beat and the subtitle cues, in seconds |
| `src/data.ts` | Demo data: Acme support agent, v1–v3 prompts and tools, releases, PR #517, chart buckets |
| `src/AgentVersionsLaunch.tsx` | Composition: UI camera + cursor, dive into v3's dot + iris into the world, title, subtitles |
| `src/ui/AgentVersionsPage.tsx` | The Agent versions page recreated from `lmnr-private/frontend/components/agent-versions` |
| `src/world/Agents.tsx` | Scene A: six LLM calls wire into two agents by their prompt's opening |
| `src/world/Prompt.tsx` | Scene B: the agent's prompt card; name/date lines change per run and drop out; the rest is v1 |
| `src/world/Versions.tsx` | Scene C: v1 → v2 → v3 on a rail, releases above, traces flowing, two releases side by side |
| `src/world/World.tsx` | World camera, scene hand-offs (morphs), and the app window for the payoff |
| `scripts/stills.mjs` | Batch stills |

## Chapters

1. **0–17 s, product.** Agent versions page: agents, traces-per-version chart, v3/v2/v1 → click v3 → prompt and tools diffs → dive into v3's dot.
2. **17–50.6 s, world.** Iris into the grid from the dot. Agents from calls → stable prompt = version → new versions → releases.
3. **50.6–66.4 s, payoff.** Pan down to the app: chart, v3's models and releases, its PR.
4. **66.4–73.4 s, title.** "Agent Versions / on Laminar".

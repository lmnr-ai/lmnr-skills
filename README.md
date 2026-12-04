# Agent Versions launch video (v2)

Second cut of the Laminar launch film for Agent Versions (LAM-2647), built with the updated `launch-video` skill on a fresh copy of its `example/`. The first cut (LAM-2643) is on the `launch-video/agent-versions` branch; this one reuses its page recreation, data and diagram scenes.
54.6 s, 1920×1080, 30 fps, Remotion. Two compositions: `AgentVersionsLaunchText` (on-screen text, the main cut) and `AgentVersionsLaunch` (subtitles). Every frame is a pure function of time.

```sh
npm i
npm run studio       # scrub in Remotion Studio
npm run tune         # DialKit editor: drag beats/subtitles, tune style, Save → src/timings.json, src/style.json
npm run stills -- out/s 2.6 7.3 12.4   # stills of the text cut from one bundle (--comp=AgentVersionsLaunch for subtitles)
npm run render:text  # -> out/agent-versions-launch-text.mp4 (main)
npm run render       # -> out/agent-versions-launch.mp4 (subtitles)
```

The script, phrase by phrase with its visual, is in `SCRIPT.md`.

| Path | What |
| --- | --- |
| `src/timeline.ts` | Every beat and the on-screen text / subtitle cues, in seconds |
| `src/data.ts` | Demo data: Acme support agent, v1–v3 prompts and tools, releases, PR #517, chart buckets |
| `src/AgentVersionsLaunch.tsx` | Composition: UI camera + cursor, zoom into v3's dot until it is the frame, world, end cards, text band (fitCam, progressive blur) or subtitles |
| `src/ui/AgentVersionsPage.tsx` | The Agent versions page recreated from `lmnr-private/frontend/components/agent-versions` |
| `src/world/Agents.tsx` | Six LLM calls wire into two agents by their prompt's opening |
| `src/world/Prompt.tsx` | The agent's prompt card: name and date lines change per run and drop out; the rest is v1 |
| `src/world/Versions.tsx` | v1 → v2 → v3 on a rail, releases above, traces flowing, two releases side by side |
| `src/world/World.tsx` | World camera, scene hand-offs (morphs), and the app window for the payoff |

## Chapters

1. **0–11.7 s, product.** Agents appear one by one → chart → v3, v2, v1 one by one → tight click on v3 → prompt and tools diffs → zoom into v3's dot until the frame is blank.
2. **11.7–35.9 s, world.** Calls → agents; per-run names and dates are ignored; what stays is v1; v2 (prompt), v3 (tool); releases send traces to their version, two at once.
3. **35.9–47.4 s, payoff.** One move down to the app: traffic per version, v3's models and releases, then its PR, held.
4. **47.4–54.6 s, end cards.** `laminar.sh/docs/tracing/agent-versions`, then the Laminar logo (hard cuts).

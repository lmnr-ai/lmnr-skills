# Agent Versions launch video (v3, showcase)

Third cut of the Laminar launch film for Agent Versions (LAM-2650): a 24.4 s **showcase** (product moments only, then end cards), built with the `launch-video` skill's showcase type on a fresh copy of its `example/`. The page recreation and demo data come from `launch-video/agent-versions-v2`; the world (diagram) scenes are gone, and so is any explanation of how versions are detected.
1920×1080, 30 fps, Remotion. Two compositions: `AgentVersionsLaunchText` (on-screen text, the main cut) and `AgentVersionsLaunch` (subtitles). Every frame is a pure function of time.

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
| `src/data.ts` | Demo data: four agents, Acme support agent's v1–v3 prompts and tools, releases, PR #517, chart buckets |
| `src/AgentVersionsLaunch.tsx` | Composition: UI camera + cursor, end cards, text band (fitCam, progressive blur) or subtitles |
| `src/ui/AgentVersionsPage.tsx` | The Agent versions page recreated from `lmnr-private/frontend/components/agent-versions` (project sidebar included) |
| `src/style.ts` | Backdrop and end-card colours (the editor's Style dials) |
| `src/tune/` | DialKit editor |

## Chapters

1. **0–17.6 s, product.** Agents, then v3, v2, v1, one by one → the traces-per-version chart → tight click on v3 → its Models and Releases → system prompt diff → tools diff (`escalate_to_human` added) → its PR #517, hovered and held.
2. **17.6–24.4 s, end cards.** `laminar.sh/docs/tracing/agent-versions`, then the Laminar logo (hard cuts).

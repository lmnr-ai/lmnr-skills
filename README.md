# Session View launch video (v2)

Second cut of the Session View launch film (LAM-2646), rebuilt on the `launch-video` skill's example engine.
51.3 s, 1920×1080, 30 fps, Remotion. Two compositions: `SessionViewLaunchText` (on-screen text, the main cut) and
`SessionViewLaunch` (subtitles). Every frame is a pure function of time.

```sh
npm i
npm run studio       # scrub in Remotion Studio
npm run tune         # DialKit editor: drag beats/subtitles, tune style, Save → src/timings.json, src/style.json
npm run render:text  # -> out/session-view-launch-text.mp4 (main)
npm run render       # -> out/session-view-launch.mp4 (subtitles)
```

| Path | What |
| --- | --- |
| `src/timeline.ts` | Every beat and the on-screen phrases, in seconds |
| `src/data.ts` | Fictional demo data (an online store's support agent, session `refund-chat-4821`, 3 turns + a live one) |
| `src/SessionViewLaunch.tsx` | Composition: UI camera + cursor, zoom into the LLM icon to blank, world, end cards, text band or subtitles |
| `src/ui/` | Session View recreated from `lmnr/frontend/components/traces/chat-session-view/`: sessions table, thread, trace panel |
| `src/world/TraceTile.tsx` | A trace on the 40 px grid: counts header, one row per span, session id footer |
| `src/world/World.tsx` | World camera and scenes: a trace, traces grouped by session id, trace → turn, the card growing into the app |
| `src/tune/` | DialKit editor |

## Chapters

1. **0–10.8 s, product.** Sessions arrive one by one → click `refund-chat-4821` → its turns arrive one by one →
   the `2h 16m` divider and the failed turn → zoom into the turn's LLM icon until the frame is blank.
2. **10.8–29.6 s, world.** The failed turn's trace (spans one by one) → traces from other sessions → this session's
   traces line up in the session → the trace fills a turn (message, work, reply) → the turn card grows into the app.
3. **29.6–44.3 s, payoff.** Tight on the worked row, click "Open trace" → the trace beside the chat → the failed
   tool call in the transcript → a new turn arrives live, held.
4. **44.3–51.3 s, end cards.** `laminar.sh/docs/tracing/sessions`, then the Laminar logo.

# Session View launch video (v3, showcase)

Third cut of the Session View launch film (LAM-2649): a 24 s showcase. It shows only product moments, back to back, then the end cards.
1920×1080, 30 fps, Remotion. Two compositions: `SessionViewLaunchText` (on-screen text, the main cut) and
`SessionViewLaunch` (subtitles). Every frame is a pure function of time. Built from the v2 source
(`launch-videos/session-view-v2`): same UI recreations and camera/text engine, with the world scenes deleted.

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
| `src/SessionViewLaunch.tsx` | Composition: UI camera + cursor, end cards, text band (eased progressive blur) or subtitles |
| `src/ui/` | Session View recreated from `lmnr/frontend/components/traces/chat-session-view/`: sessions table, thread, trace panel |
| `src/look.ts` | Backdrop and text-band colours (the editor's Style panel) |
| `src/tune/` | DialKit editor |

## What plays

| Time | On screen | Picture |
| --- | --- | --- |
| 0.3 | Every conversation | Sessions arrive one by one, click `refund-chat-4821` |
| 1.8 | as one chat. | Its turns arrive one by one |
| 4.0 | Spot where it went wrong. | The `2h 16m` wait and the turn with 1 error under it |
| 6.5 | Open its trace | Tight on the worked row, click "Open trace" |
| 8.1 | right beside the chat. | The trace panel beside the thread |
| 10.6 | See exactly what failed. | The transcript, with the failed `get_refund_status` call |
| 13.4 | New turns arrive live. | A new turn arrives at the bottom of the thread, held |
| 17.3 | | End cards: `laminar.sh/docs/tracing/sessions`, then the Laminar logo (to 24.0) |

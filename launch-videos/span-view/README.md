# Span View launch video (showcase)

The launch film for the reworked span view (LAM-2654; lmnr #2673, #2726): a 26.9 s showcase. It shows product
moments only, then the CTA slide and end cards. 1920×1080, 30 fps, Remotion. Two compositions: `SpanViewLaunchText`
(on-screen text, the main cut) and `SpanViewLaunch` (subtitles). Every frame is a pure function of time.
Built from a fresh copy of the skill's `example/` (world scenes deleted); the trace panel started from the Session
View film's recreation (`launch-videos/session-view-v3`).

```sh
npm i
npm run studio       # scrub in Remotion Studio
npm run tune         # DialKit editor: drag beats/subtitles, tune style, Save → src/timings.json, src/style.json
npm run music        # re-score public/music/*.mp3 after retiming (CUE in scripts/music.mjs)
npm run render:text  # -> out/span-view-launch-text.mp4 (main)
npm run render       # -> out/span-view-launch.mp4 (subtitles)
```

| Path | What |
| --- | --- |
| `src/timeline.ts` | Every beat and the on-screen phrases, in seconds |
| `src/data.ts` | Fictional demo data: Acme's support agent, refund for order #4821, the 4th LLM call opened |
| `src/SpanViewLaunch.tsx` | Composition: UI camera + cursor, CTA slide, end cards, text band (eased progressive blur) or subtitles |
| `src/ui/SpanPanel.tsx` | The span view, from `lmnr/frontend/components/traces/span-view/` (+ `span-turn/`, `span-controls.tsx`) |
| `src/ui/TracePanel.tsx` | The trace side panel: header, search, condensed timeline, transcript |
| `src/ui/Shell.tsx`, `TracesPage.tsx` | Sidebar, inset content card, footer; the traces page behind the panel |
| `src/look.ts` | Backdrop and text-band colours (the editor's Style panel) |
| `src/tune/` | DialKit editor |

The UI is rebuilt from `lmnr` main and checked against the running app (dev stack, dark scheme, 1512×982):
panel widths, header rows, tab bar, section headers ("LLM Messages" picker), context card, message cards
(role header `#202020`, body `#121212`, border `#2c2c2c`), tool rows, role colours and the transcript were matched
to computed styles. Deliberate differences: the span panel is widened from its 405 px default to 600 px (the user
can drag it), and code text uses the bundled JetBrains Mono instead of the system `ui-monospace`, so wraps are stable.

## What plays

| Time | On screen | Picture |
| --- | --- | --- |
| 0.3 | Open any LLM call | Trace panel over the traces table; transcript rows arrive; click the 4th `gpt-4.1` call |
| 2.05 | and see just what's new. | The span panel opens: Input = "Show 7 earlier messages" + the 2 new tool results, then Output |
| 5.25 | Tool calls fit on one line. | Closer on the one-line tool rows |
| 7.45 | Open one to see what failed. | Click `get_refund_status`: `{"error": "refund_id missing for order 4821", …}` |
| 10.2 | Link to any message. | Close on that card: hover shows the link button, click → check |
| 13.15 | The full history, one click away. | Click "Show 7 earlier messages": System, User, the earlier calls and results arrive one by one |
| 17.2 | | CTA: "Show 7 earlier messages" alone, clicked once (flips to "Hide…") |
| 19.9 | | End cards: `laminar.sh/docs/platform/viewing-traces`, then the Laminar logo (to 26.9) |

Music: `piano` (Salamander Grand Piano by Alexander Holm, CC BY 3.0: credit it where the video is published).

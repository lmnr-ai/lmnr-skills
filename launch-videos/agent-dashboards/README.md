# Agent dashboards launch video (showcase)

LAM-2653: a 23.2 s showcase (v2) of asking Laminar Agent for a dashboard. It has only product moments, then the CTA slide and end cards.
1920×1080, 30 fps, Remotion. Two compositions: `DashboardsLaunchText` (on-screen text, the main cut) and
`DashboardsLaunch` (subtitles). Every frame is a pure function of time. Copied from `skills/launch-video/example`, with the world scenes deleted.

```sh
npm i
npm run studio       # scrub in Remotion Studio
npm run tune         # DialKit editor: drag beats/subtitles, tune style, Save → src/timings.json, src/style.json, src/music.json
npm run render:text  # -> out/agent-dashboards-launch-text.mp4 (main)
npm run render       # -> out/agent-dashboards-launch.mp4 (subtitles)
npm run music        # re-score public/music/*.mp3 after retiming
```

| Path | What |
| --- | --- |
| `src/timeline.ts` | Every beat and the on-screen phrases, in seconds |
| `src/data.ts` | Fictional demo data (`acme-support`, dashboard "Weekly costs", 4 models, $1,284.60 for the week, the chart's SQL) |
| `src/DashboardsLaunch.tsx` | Composition: UI camera + cursor, CTA slide, end cards, text band (eased progressive blur) or subtitles |
| `src/ui/AppFrame.tsx` | Project sidebar collapsed to its icon rail, inset content card, bottom bar (`lmnr-private/frontend/app/(auth)/(app)/project/[projectId]/layout.tsx`) |
| `src/ui/AgentPanel.tsx` | Laminar Agent panel: step list, "N steps" fold, context badge, input (`lmnr-private/frontend/components/agent/private/`) |
| `src/ui/DashboardPage.tsx`, `src/ui/Charts.tsx` | Dashboard header, grid, chart cards: Value, line, stacked bar, horizontal bar, table (`components/dashboards`, `components/chart-builder`) |
| `src/ui/EditorPage.tsx` | Two-pane chart editor: Advanced mode, chart type buttons, SQL, preview (`components/dashboards/editor`) |
| `src/look.ts` | Backdrop and text-band colours (the editor's Style panel) |

## What plays

| Time | On screen | Picture |
| --- | --- | --- |
| 0.3 | Ask for the dashboard you want. | The empty "Weekly costs" dashboard with the agent open; push in to the input as the request types out, click send |
| 3.9 | Laminar Agent builds it. | The agent's steps one by one (thought, `describe_tables`, `query_sql`, thought, `upsert_chart`), then pull back as the 4 charts land one at a time and the reply streams |
| 10.5 | Every chart is SQL | "More options" → Edit: the editor, the agent's SQL beside the preview |
| 12.3 | you can tweak. | Click "Bar": the preview becomes a stacked bar chart, held |
| 14.5 | | CTA: the agent input with "Hey Laminar Agent, build me a dashboard", send clicked once |
| 17.2 | | `laminar.sh`, then the Laminar logo (to 23.2) |

Clicks have no ring: the clicked element shows them with its hover and active background (`clickState` in `ui/Cursor.tsx`).

Music: `pulse` (default in `src/music.json`). The riser runs into the charts landing, the busy parts stop on the CTA, and the final chord lands on the first end card. `piano` and `strings` are scored to the same cues.

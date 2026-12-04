# Trace compression launch video (LAM-2655)

A short user-benefit film, copied from the `launch-video` skill's `example/`.
27.2 s, 1920×1080, 30 fps, Remotion. Two compositions: `TraceCompressionText` (on-screen text, the main cut) and `TraceCompression` (subtitles). Every frame is a pure function of time.

```sh
npm i
npm run studio       # scrub in Remotion Studio
npm run tune         # DialKit editor: drag beats/subtitles, tune style, Save → src/timings.json, src/style.json
npm run render:text  # -> out/trace-compression-text.mp4 (main)
npm run render       # -> out/trace-compression.mp4 (subtitles)
npm run music        # re-score public/music/*.mp3 after retiming
```

| Path | What |
| --- | --- |
| `src/timeline.ts` | Every beat and the five lines, in seconds |
| `src/data.ts` | Demo data: the 7-call run (28 messages, 7 unique) and the Scale-plan usage (95% compressed = 20x) |
| `src/TraceCompression.tsx` | Composition: diagram, UI camera, CTA slide, end cards, on-screen text band or subtitles |
| `src/world/Resend.tsx` | The one diagram: calls resend their history, repeats fade to the app's "Compressed" opacity |
| `src/ui/UsagePage.tsx` | Settings → Usage, recreated from `lmnr/frontend/components/workspace/usage` (plan overview, Data ingestion and Signals cards) |
| `src/tune/` | DialKit editor (Style dials are generated from `world/style.ts`) |

## Chapters

1. **0–7.25 s, diagram.** "Agents resend their history on every LLM call.": 7 columns stack up to 28 messages. "Laminar stores each message once.": the repeats fade, 28 → 7 stored.
2. **7.25–18.9 s, product.** The Usage page fades in, daily bars arrive one by one. "20x less trace data to store.": push into Data ingestion (faint "Compressed" over a thin solid "Counted as usage"; Compressed 984.70 GB (95%)). "You're billed after compression.": up to the estimated bill (51.83 GB of 100 GB included, $0.00). "No setup. Nothing lost.": the whole page, held.
3. **18.9–27.2 s, ending.** CTA slide ("Get started – free", the landing button, one click) → "laminar.sh/pricing" → the Laminar logo.

Music: `pulse` (set in `src/music.json`); `piano` and `strings` are scored to the same beats. The UI was built from code only (no live stack). The product chapter has no app sidebar (project nav), only the settings sidebar.

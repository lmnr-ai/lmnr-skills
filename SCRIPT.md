# Agent Versions launch film v3: script

A showcase: what a user gets from the page, in the order the page shows it. No mechanism (how agents or versions are detected).
Written from `docs/tracing/agent-versions.mdx` and `lmnr-private/frontend/components/agent-versions/`. Times are the cues in `src/timeline.ts`; in the main cut they are on-screen text.

| Time | Text | Visual |
| --- | --- | --- |
| 0.4 | Every agent and every version, in one place. | The whole page: four agents, then v3, v2, v1, one by one |
| 3.2 | See how much traffic each version served. | Onto the traces-per-version chart; bars grow, coloured by version |
| 5.8 | Open one | Tight on v3's row; click |
| 7.1 | to see the release it shipped in, | v3 opens: Models, Releases (`c81f04e`) |
| 9.4 | exactly what changed in the prompt | Scroll to the v2 → v3 system prompt diff (one added line) |
| 11.7 | and in the tools, | The tools diff: `escalate_to_human` added, 3 unchanged |
| 13.7 | and the PR behind it. | v3's PR #517, hovered, held to the cut |
| 17.6 | — | `laminar.sh/docs/tracing/agent-versions` |
| 21.0 | — | Laminar logo |

# Agent Versions launch film v2: script

Written from `docs/tracing/agent-versions.mdx` and `lmnr-private/frontend/components/agent-versions/`, cut down from the first cut's sentences to phrases that land on their reveals.
Times are the cues in `src/timeline.ts`; in the main cut they are on-screen text.

| Time | Chapter | Text | Visual |
| --- | --- | --- | --- |
| 0.4 | Product | Laminar finds your agents. | Agents list, one by one |
| 2.5 | Product | Every prompt or tool change | Camera onto the traces-per-version chart; bars grow by version |
| 4.6 | Product | is a new version. | v3, v2, v1 rows, one by one |
| 6.6 | Product | Open one | Tight on v3's row; click |
| 8.1 | Product | to see what changed. | Scroll to the system prompt diff and the tools diff (+ `escalate_to_human`); zoom into v3's dot |
| 12.1 | World | Calls with the same system prompt | Six LLM calls, one by one |
| 14.3 | World | are one agent. | Two agents; calls wire into them |
| 17.7 | World | Names and dates change every run | The agent's prompt card; name and date lines change per run |
| 20.0 | World | and are ignored. | …and are struck out |
| 21.6 | World | What stays the same | Stable lines and tools light up |
| 23.1 | World | is the version. | The card is v1 |
| 26.0 | World | A prompt change is v2. | v2, with a new prompt line |
| 27.8 | World | A new tool is v3. | v3, with `escalate_to_human` |
| 29.8 | World | Each release | Four release SHAs, one by one |
| 31.1 | World | sends its traces to its version, | Traces flow from each release to its version; counts go up |
| 33.6 | World | even two at once. | 7d42b10 (v2) and c81f04e (v3) run side by side |
| 37.0 | Payoff | See the traffic per version, | Down to the app: the chart, v2 → v3 handover |
| 39.6 | Payoff | its models and releases, | v3's Models and Releases |
| 42.2 | Payoff | and the PR that changed it. | Scroll to v3's PR #517; tight on the link, held |
| 47.4 | End | — | `laminar.sh/docs/tracing/agent-versions` |
| 51.0 | End | — | Laminar logo |

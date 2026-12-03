# Agent Versions launch film: script

Written from the brief (LAM-2643), `docs/tracing/agent-versions.mdx` and `lmnr-private/frontend/components/agent-versions/`.
One visual idea per line. Times are the subtitle cues in `src/timeline.ts`.

| # | Chapter | Line | Visual |
| --- | --- | --- | --- |
| 1 | Product | Laminar finds the agents in your traces. | Agent versions page; the Agents list fills in |
| 2 | Product | Each change to a prompt or tool becomes a new version. | Traces-per-version chart grows; v3, v2, v1 rows appear |
| 3 | Product | Open a version to see exactly what changed. | Click v3; system prompt diff, then tools diff (+ `escalate_to_human`) |
| 4 | World | Calls that open with the same system prompt form one agent. | Six LLM calls wire into two agents |
| 5 | World | Text that changes per request, like names and dates, is ignored. | The agent's prompt: name and date lines cycle per run, then drop out |
| 6 | World | The prompt and tools that stay the same are the version. | Stable lines and tools light up; the card becomes v1 |
| 7 | World | Change either one, and the agent gets a new version. | v1 → v2 (prompt line added) → v3 (tool added) |
| 8 | World | Attach a release, and each trace maps to the exact commit. | Git SHAs above the versions, traces flowing down; two SHAs share v2 |
| 9 | World | Even when two releases run side by side. | 7d42b10 and c81f04e stream at once, each into its own version |
| 10 | Payoff | See how much traffic each version served, | Back in the app (window in the world): chart, v2 → v3 handover |
| 11 | Payoff | which models and releases it ran on, | v3's Models and Releases |
| 12 | Payoff | and the pull request that changed it. | v3's linked PR #517 |
| — | Title | Agent Versions / on Laminar | |

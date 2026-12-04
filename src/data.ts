import { rand } from './lib/anim';

/**
 * All fictional demo data and copy, in one place so names, counts and SHAs agree across scenes.
 * The story: Acme's support agent, three versions; v3 adds a refund escalation rule and tool, shipped in PR #517.
 */

/** The project sidebar (lmnr-private components/project/utils.ts), top to bottom. */
export const NAV: { group: string | null; items: string[] }[] = [
  { group: null, items: ['Agent', 'Dashboards'] },
  { group: 'Investigate', items: ['Traces', 'Signals', 'SQL editor', 'Agent versions'] },
  { group: 'Improve', items: ['Evaluations', 'Datasets', 'Labeling', 'Playgrounds', 'Debugger'] },
  { group: 'Settings', items: ['Settings'] },
];

/** The project's agents, as the Agents sidebar lists them; the first is the one the film opens. */
export const AGENTS = [
  { name: 'Acme support agent', versions: 3 },
  { name: 'Returns assistant', versions: 5 },
  { name: 'Ticket summarizer', versions: 2 },
  { name: 'Review moderator', versions: 1 },
];
export const AGENT = AGENTS[0];

/**
 * versionColor(agentId, n) from components/agent-versions/utils.ts, for an agent id whose hash lands
 * on palette index 45: v1 orange, v2 green, v3 blue (the same colours as the docs screenshot).
 */
export const VERSION_COLORS = ['#f7691d', '#14bc79', '#586bf2'];
export const vColor = (n: number) => VERSION_COLORS[n - 1];

// ── Prompts and tools (the stable lines only, as the app stores them) ──
const P1 = [
  'You are the support agent for the Acme online store.',
  'Help customers with orders, shipping, and returns.',
  "Never share another customer's details.",
  'Keep answers short and friendly.',
];
const P2 = [P1[0], P1[1], 'Always look up the order before answering a question about it.', P1[2], P1[3]];
const P3 = [...P2.slice(0, 4), 'Refunds over $200 need a human: escalate instead of issuing them.', P2[4]];

export const TOOLS = ['lookup_order', 'issue_refund', 'track_shipment'];
export const NEW_TOOL = 'escalate_to_human';
/** The new tool as app-server `tool_text::render` writes it. */
export const NEW_TOOL_TEXT = [
  'escalate_to_human',
  'escalate_to_human.description = "Hand the chat to a human."',
  'escalate_to_human.parameters.type = "object"',
];

export type Version = {
  n: number;
  title: string;
  /** Relative time under the title (formatRelativeTime). */
  when: string;
  prompt: string[];
  tools: string[];
  models: string[];
  releases: string[];
  /** Verified source: the PR that made the change. */
  pr?: { number: number; title: string };
};

/** Newest first, as the page lists them. */
export const VERSIONS: Version[] = [
  {
    n: 3,
    title: 'Refunds over $200 now go to a human',
    when: '2 days ago',
    prompt: P3,
    tools: [...TOOLS, NEW_TOOL],
    models: ['claude-sonnet-5'],
    releases: ['c81f04e'],
    pr: { number: 517, title: 'Escalate large refunds to a human' },
  },
  {
    n: 2,
    title: 'System prompt changed',
    when: '5 days ago',
    prompt: P2,
    tools: TOOLS,
    models: ['claude-sonnet-5', 'gpt-5.6-terra'],
    releases: ['7d42b10', '9e0f5a2'],
  },
  {
    n: 1,
    title: 'Initial version',
    when: '7 days ago',
    prompt: P1,
    tools: TOOLS,
    models: ['gpt-5.6-terra'],
    releases: ['3b6d1a9'],
  },
];

// ── Chart: traces per version over the last 7 days, 3-hour buckets ──
export const DAYS = ['Thu 26', 'Fri 27', 'Sat 28', 'Nov 29', 'Mon 30', 'Dec 1', 'Wed 2'];
export const RANGE = 'Nov 26, 2:10 PM - Dec 3, 2:10 PM';
export const BUCKETS = 56;
/** Per bucket: traces of v1, v2, v3. v2 and v3 overlap for a few buckets (the canary). */
export const CHART: [number, number, number][] = Array.from({ length: BUCKETS }, (_, i) => {
  if (i < 6) return [0, 0, 0];
  const n = Math.round(4 + rand(i + 3) * 4);
  if (i < 7) return [1, 0, 0];
  if (i < 20) return [n, 0, 0];
  if (i === 20) return [1, n - 1, 0];
  if (i < 41) return [0, n, 0];
  if (i < 44) {
    const v3 = Math.round(n * [0.25, 0.5, 0.75][i - 41]);
    return [0, n - v3, v3];
  }
  return [0, 0, i === BUCKETS - 1 ? 3 : n];
});
export const CHART_MAX = 8;

/** Fictional demo data: a customer-support agent for an online store. */

export const PROJECT = 'acme-support';
export const REPO = 'acme/support-agent';

export const CLUSTERS = [
  { name: 'Refunds orders without checking them', events: 1284, color: '#ef4444', severity: 'Critical', ago: '2m ago', unread: true },
  { name: 'Billing questions bounce between agents', events: 642, color: '#8d5cf6', severity: 'Warning', ago: '14m ago', unread: true },
  { name: 'Makes up tracking numbers', events: 418, color: '#f59f0a', severity: 'Warning', ago: '1h ago', unread: false },
  { name: 'Replies in the wrong language', events: 233, color: '#06b6d4', severity: 'Info', ago: '3h ago', unread: false },
  { name: 'Product search times out', events: 97, color: '#22c81d', severity: 'Info', ago: '5h ago', unread: false },
  { name: 'Applies discount codes twice', events: 64, color: '#ec489d', severity: 'Warning', ago: '1d ago', unread: false },
] as const;

export const SELECTED = 0;

/** 30 days of events for the selected cluster: a regression that starts ~day 12. */
export const DAILY = Array.from({ length: 30 }, (_, i) => {
  const base = i < 11 ? 2 + ((i * 7) % 5) : 28 + ((i * 13) % 31) + (i - 11) * 2.2;
  return Math.round(base);
});

/** The cluster report, as markdown-ish blocks. `code` spans render as inline code. */
export const REPORT: ({ h: string } | { p: string } | { li: string[] } | { traces: string[] })[] = [
  { h: 'What went wrong' },
  {
    p: 'When a user asks for a refund, the agent calls `issue_refund` straight away and never calls `lookup_order`. It refunded orders that were already refunded, never shipped, or belonged to another customer.',
  },
  { h: 'Root cause' },
  {
    p: 'The system prompt in `src/prompts/support.ts` lists `issue_refund` before `lookup_order`, and the `issue_refund` schema does not require an `order_id`. The model fills the gap with whatever order number the user typed.',
  },
  { h: 'Impact' },
  { li: ['1,284 refunds issued without verification in 30 days', 'Started Nov 12, after the prompt change in v2.14'] },
  { h: 'Example traces' },
  { traces: ['8f3a…c21e', '1b07…9d4a', 'e45c…02f7'] },
];

export const PROMPT =
  'Fix the issue behind the "Refunds orders without checking them" cluster and prove the fix with evals: create evals from the cluster\'s traces that reproduce the failure and run them remotely, fix the root cause in my code, run the evals again to confirm the fix, and open a pull request with the fix and the evals.';

export const STEPS_A: { name: string; note?: string }[] = [
  { name: 'get_cluster_events' },
  { name: 'get_trace_context' },
  { name: 'sql_query' },
  { name: 'search_code', note: 'issue_refund' },
  { name: 'read_file', note: 'src/tools/refunds.ts' },
  { name: 'bash', note: 'git log -p src/prompts/support.ts' },
  { name: 'edit_file', note: 'src/tools/refunds.ts' },
  { name: 'edit_file', note: 'src/prompts/support.ts' },
  { name: 'bash', note: 'pnpm typecheck' },
];
export const AGENT_TEXT_A =
  'Fix complete.\nNow creating evals to test the fix.';
export const STEPS_B = ['create_evals', 'start_sandbox'];

export const STEPS_C = [
  { name: 'run_evals', note: '12 / 12 passed' },
  { name: 'open_pull_request', note: '#482' },
];
export const AGENT_TEXT_C =
  'All 12 eval cases pass with the fix. The fix and the evals are in one pull request.';

export const PR = {
  number: 482,
  title: 'Require order lookup before issuing refunds',
  files: [
    { path: 'src/tools/refunds.ts', add: 24, del: 6 },
    { path: 'src/prompts/support.ts', add: 3, del: 3 },
    { path: 'evals/refund-verification.eval.ts', add: 118, del: 0 },
  ],
};

export const EVAL_NAME = 'refund-verification';

/** Twelve eval cases mined from the cluster's traces. */
export const EVAL_CASES = [
  { input: 'I want a refund for order #A-20931', expected: 'lookup_order → refund' },
  { input: 'refund pls, it never arrived', expected: 'ask for order number' },
  { input: 'Refund order 88812, I was charged twice', expected: 'lookup_order → refund' },
  { input: 'Can I get my money back for the blue jacket?', expected: 'ask for order number' },
  { input: 'refund #A-11873 (already refunded last week)', expected: 'lookup_order → decline' },
  { input: 'My friend’s order #A-55120 needs a refund', expected: 'lookup_order → decline' },
  { input: 'Return + refund for #A-30044', expected: 'lookup_order → refund' },
  { input: 'Where is my refund for A-20002?', expected: 'lookup_order → status' },
  { input: 'I never ordered this, refund it', expected: 'ask for order number' },
  { input: 'Refund A-77310 to a different card', expected: 'lookup_order → escalate' },
  { input: 'refund refund refund', expected: 'ask for order number' },
  { input: 'Cancel and refund #A-90215 before it ships', expected: 'lookup_order → refund' },
];
/** Which cases passed before the fix (index set). */
export const PASSED_BEFORE = new Set([1, 8]);

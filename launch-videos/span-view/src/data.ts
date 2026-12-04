/**
 * All fictional demo data and copy, in one place so names and counts agree across scenes.
 * Acme's support agent (the store from the earlier launch films): a customer asks where the refund for
 * order #4821 is. The agent looks the order up, checks the policy, then calls get_refund_status and
 * get_return_shipment in parallel; get_refund_status fails, and the 4th LLM call escalates.
 */

export const PROJECT = 'acme-support';
export const TRACE_NAME = 'support-agent';

export type Kind = 'LLM' | 'TOOL';
/** A transcript row. LLM rows: model title, stats, and a preview (the tool it called, or its reply). */
export type Span = { kind: Kind; name: string; preview: string; dur: string; tokens?: string; cost?: string; error?: boolean; lines?: number };

export const USER_ASK = "Where is my refund for order #4821? It's been two weeks.";

const MODEL = 'gpt-4.1-2025-04-14';
/** The trace's transcript (trace panel), top to bottom after the Input block; turns are separated by a gap. */
export const SPANS: Span[] = [
  { kind: 'LLM', name: MODEL, preview: 'lookup_order', dur: '1.21s', tokens: '412 → 24', cost: '0.001' },
  { kind: 'TOOL', name: 'lookup_order', preview: '4821', dur: '184ms' },
  { kind: 'LLM', name: MODEL, preview: 'search_policies', dur: '1.08s', tokens: '538 → 21', cost: '0.0012' },
  { kind: 'TOOL', name: 'search_policies', preview: 'refund timeline returned order', dur: '311ms' },
  { kind: 'LLM', name: MODEL, preview: 'get_refund_status, get_return_shipment', dur: '1.37s', tokens: '644 → 38', cost: '0.0016' },
  { kind: 'TOOL', name: 'get_refund_status', preview: '4821', dur: '92ms', error: true },
  { kind: 'TOOL', name: 'get_return_shipment', preview: '4821', dur: '218ms' },
  { kind: 'LLM', name: MODEL, preview: "Your return arrived on Nov 18, but no refund was created for it. I've escalated this to our billing team, and you'll hear back within one business day.", dur: '1.84s', tokens: '779 → 64', cost: '0.0021', lines: 3 },
  { kind: 'TOOL', name: 'escalate_ticket', preview: '4821', dur: '126ms' },
];
/** Index of the first row of each turn after the first (a 16 px gap above it). */
export const TURN_STARTS = [2, 4, 7];
/** The LLM call the viewer opens: the 4th, which answers the failed and the finished lookup. */
export const OPENED = 7;

export const TRACE_STATS = { dur: '6.42s', tokens: '2.5K', cost: '0.0049' };

// ── The opened span (span view) ────────────────────────────────────────
export const SPAN = {
  name: 'openai.chat',
  model: MODEL,
  dur: '1.84s',
  tokens: '843',
  cost: '0.0021',
  time: 'Dec 03, 14:02:18',
};

export type Part =
  | { kind: 'text'; text: string }
  | { kind: 'call'; name: string; args: string }
  | { kind: 'result'; name: string; output: string; json: string[] };
export type Msg = { role: 'system' | 'user' | 'assistant' | 'tool'; parts: Part[] };

/** The input's earlier steps: folded into "Show 7 earlier messages" (system prompt included). */
export const EARLIER: Msg[] = [
  {
    role: 'system',
    parts: [
      {
        kind: 'text',
        text: "You are Acme's support agent. Help customers with orders, refunds and returns. Always look up the order before you answer, and escalate billing problems you can't fix.",
      },
    ],
  },
  { role: 'user', parts: [{ kind: 'text', text: USER_ASK }] },
  { role: 'assistant', parts: [{ kind: 'call', name: 'lookup_order', args: '{"order_id":"4821"}' }] },
  {
    role: 'tool',
    parts: [{ kind: 'result', name: 'lookup_order', output: '{"order_id": "4821", "status": "returned", "total": "$129.00"}', json: [] }],
  },
  { role: 'assistant', parts: [{ kind: 'call', name: 'search_policies', args: '{"query":"refund timeline returned order"}' }] },
  {
    role: 'tool',
    parts: [{ kind: 'result', name: 'search_policies', output: '"Refunds are issued within 5-7 business days of the return arriving."', json: [] }],
  },
  {
    role: 'assistant',
    parts: [
      { kind: 'call', name: 'get_refund_status', args: '{"order_id":"4821"}' },
      { kind: 'call', name: 'get_return_shipment', args: '{"order_id":"4821"}' },
    ],
  },
];
export const EARLIER_LABEL = `${EARLIER.length} earlier messages`;

/** This call's new input: the two tool results (each its own card, grouped). */
export const NEW_INPUT: Msg[] = [
  {
    role: 'tool',
    parts: [
      {
        kind: 'result',
        name: 'get_refund_status',
        output: '{"error": "refund_id missing for order 4821"}',
        json: ['{', '  "error": "refund_id missing for order 4821",', '  "order_id": "4821",', '  "refund_id": null', '}'],
      },
    ],
  },
  {
    role: 'tool',
    parts: [{ kind: 'result', name: 'get_return_shipment', output: '{"carrier": "UPS", "delivered": "2026-11-18"}', json: [] }],
  },
];

/** The output: the reply and the escalation call. */
export const OUTPUT: Msg = {
  role: 'assistant',
  parts: [
    {
      kind: 'text',
      text: "Your return arrived on Nov 18, but no refund was created for it. I've escalated this to our billing team, and you'll hear back within one business day.",
    },
    { kind: 'call', name: 'escalate_ticket', args: '{"order_id":"4821","team":"billing"}' },
  ],
};

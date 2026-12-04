/**
 * All fictional demo data and copy, in one place so names and counts agree across scenes.
 * Acme's support agent (the store from the earlier launch films): a customer asks where the refund for
 * order #4821 is. The agent looks the order up, checks the policy, then calls get_refund_status and
 * get_return_shipment in parallel; get_refund_status fails, and the 4th LLM call escalates.
 */

export const PROJECT = 'acme-support';
export const TRACE_NAME = 'support-agent';

export type Kind = 'LLM' | 'TOOL';
export type Span = { kind: Kind; name: string; preview: string; dur: string; tokens?: string; error?: boolean };

export const USER_ASK = "Where is my refund for order #4821? It's been two weeks.";

/** The trace's transcript (trace panel), top to bottom after the Input block. */
export const SPANS: Span[] = [
  { kind: 'LLM', name: 'gpt-4.1', preview: 'Let me look up your order.', dur: '1.21s', tokens: '1,904' },
  { kind: 'TOOL', name: 'lookup_order', preview: '{"order_id": "4821"}', dur: '0.18s' },
  { kind: 'LLM', name: 'gpt-4.1', preview: 'Checking our refund policy for returned orders.', dur: '1.08s', tokens: '2,236' },
  { kind: 'TOOL', name: 'search_policies', preview: '{"query": "refund timeline returned order"}', dur: '0.31s' },
  { kind: 'LLM', name: 'gpt-4.1', preview: 'Checking the refund and the return shipment.', dur: '1.37s', tokens: '2,671' },
  { kind: 'TOOL', name: 'get_refund_status', preview: '{"order_id": "4821"}', dur: '0.09s', error: true },
  { kind: 'TOOL', name: 'get_return_shipment', preview: '{"order_id": "4821"}', dur: '0.22s' },
  { kind: 'LLM', name: 'gpt-4.1', preview: 'Your return arrived on Nov 18, but no refund was created for it.', dur: '1.84s', tokens: '3,412' },
  { kind: 'TOOL', name: 'escalate_ticket', preview: '{"order_id": "4821", "team": "billing"}', dur: '0.12s' },
];
/** The LLM call the viewer opens: the 4th, which answers the two failed/finished lookups. */
export const OPENED = 7;

export const TRACE_STATS = { dur: '6.42s', tokens: '10,223', cost: '0.024' };

// ── The opened span (span view) ────────────────────────────────────────
export const SPAN = {
  name: 'openai.chat',
  model: 'gpt-4.1',
  tools: 6,
  dur: '1.84s',
  tokens: '3,412',
  cost: '0.0081',
  time: '12/03/2026, 14:02:18',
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
    parts: [{ kind: 'result', name: 'lookup_order', output: '{"order_id":"4821","status":"returned","total":"$129.00"}', json: [] }],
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
        output: '{"error":"refund_id missing for order 4821"}',
        json: ['{', '  "error": "refund_id missing for order 4821",', '  "order_id": "4821",', '  "refund_id": null', '}'],
      },
    ],
  },
  {
    role: 'tool',
    parts: [{ kind: 'result', name: 'get_return_shipment', output: '{"carrier":"UPS","delivered":"2026-11-18"}', json: [] }],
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

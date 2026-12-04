/** Fictional demo data: one support conversation with an online store's agent. One source for names and counts. */

export const SESSION_ID = 'refund-chat-4821';
export const USER_ID = 'user-1042';
export const MODEL = 'gpt-5.6-terra';

export type SpanKind = 'LLM' | 'TOOL';
export type Span = { kind: SpanKind; name: string; error?: boolean; preview?: string; dur: string; tokens?: string; cost?: string };

/** Reply lines are pre-broken so heights are known without measuring; **bold** renders as markdown bold. */
export type Turn = {
  user: string;
  time: string; // formatTimestamp: "Dec 03, 14:02"
  start: number; // seconds since 14:00:00, for gaps and the session duration
  end: number;
  spans: Span[];
  reply: string[][]; // paragraphs → lines
  stats: { dur: string; tokens: number; cost: number };
};

const llm = (preview: string, dur: string, tokens: string, cost: string): Span => ({ kind: 'LLM', name: MODEL, preview, dur, tokens, cost });
const tool = (name: string, preview: string, dur: string, error = false): Span => ({ kind: 'TOOL', name, preview, dur, error });

export const TURNS: Turn[] = [
  {
    user: "Hi, my order #A-20931 still hasn't arrived. It's been two weeks.",
    time: 'Dec 03, 14:02',
    start: 130,
    end: 136.8,
    spans: [
      llm('lookup_order(order_id: "A-20931")', '1.92s', '1.2K', '0.0014'),
      tool('lookup_order', '{"status":"shipped","carrier":"UPS","total":84.0}', '214ms'),
      tool('get_shipping_status', '{"last_scan":"Nov 18","state":"in_transit"}', '388ms'),
      llm('Sorry about that! Order #A-20931 shipped on Nov 14…', '3.41s', '1.9K', '0.0028'),
    ],
    reply: [
      ["Sorry about that! Order **#A-20931** shipped on Nov 14 with UPS, but tracking hasn't moved", 'since Nov 18, so it looks lost in transit.'],
      ['I can send a replacement or refund the **$84.00**. Which would you prefer?'],
    ],
    stats: { dur: '6.84s', tokens: 3100, cost: 0.0042 },
  },
  {
    user: 'A refund, please.',
    time: 'Dec 03, 14:03',
    start: 196,
    end: 200.1,
    spans: [
      llm('issue_refund(order_id: "A-20931", amount: 84.0)', '1.48s', '1.1K', '0.0012'),
      tool('issue_refund', '{"queued":true}', '96ms'),
      llm("Done! I've started a refund of $84.00…", '2.37s', '1.5K', '0.0019'),
    ],
    reply: [["Done! I've started a refund of **$84.00** to your Visa ending in 4417.", "You'll get a confirmation email shortly."]],
    stats: { dur: '4.12s', tokens: 2600, cost: 0.0031 },
  },
  {
    user: 'I never got a confirmation email. Did the refund go through?',
    time: 'Dec 03, 16:19',
    start: 8364,
    end: 8369.4,
    spans: [
      llm('get_refund_status(order_id: "A-20931")', '1.66s', '1.3K', '0.0015'),
      tool('get_refund_status', 'RefundNotFound: no refund exists for order A-20931', '142ms', true),
      llm("I couldn't confirm the refund on our side yet…", '2.94s', '1.6K', '0.0021'),
    ],
    reply: [["I couldn't confirm the refund on our side yet, so I've escalated it to our billing team.", "They'll email you within 24 hours."]],
    stats: { dur: '5.37s', tokens: 2900, cost: 0.0036 },
  },
];

/** The turn that arrives live at the end of the film. */
export const LIVE_TURN: Turn = {
  user: 'Okay. Can I get a replacement instead?',
  time: 'Dec 03, 16:21',
  start: 8484,
  end: 8490.2,
  spans: [
    llm('check_inventory(sku: "JKT-NAVY-M")', '1.31s', '1.4K', '0.0016'),
    tool('check_inventory', '{"in_stock":12}', '120ms'),
    tool('create_order', '{"order_id":"A-21877"}', '205ms'),
    llm("Sure! I've placed a free replacement…", '2.88s', '1.7K', '0.0022'),
  ],
  reply: [["Sure! I've placed a free replacement, order **#A-21877**. It ships tomorrow with UPS Express."]],
  stats: { dur: '6.21s', tokens: 3100, cost: 0.0038 },
};

/** The failed turn: the camera dives into it, the world explains it, the payoff opens its trace. */
export const FOCUS = 2;

export const counts = (turn: Turn) => ({
  llm: turn.spans.filter((s) => s.kind === 'LLM').length,
  tool: turn.spans.filter((s) => s.kind === 'TOOL').length,
  errors: turn.spans.filter((s) => s.error).length,
});

/** formatMs from chat-session-view/format.ts for gaps of a minute or more ("2h 16m"). */
export function formatGap(s: number) {
  const m = Math.floor(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m ${Math.floor(s % 60)}s`;
}

/** formatTokensCompact / formatCostNumber from lib/traces/format.ts. */
export const fmtTokens = (n: number) => (n >= 1000 ? `${(Math.round(n / 100) / 10).toString()}K` : String(n));
export const fmtCost = (n: number) => n.toFixed(4).replace(/0+$/, '').replace(/\.$/, '.0');

/** Session stats for the header, computed like computeTraceStats (client-side over the turns shown). */
export function sessionStats(turns: Turn[]) {
  const start = turns[0].start;
  const end = turns[turns.length - 1].end;
  return {
    dur: formatGap(end - start),
    tokens: turns.reduce((a, t) => a + t.stats.tokens, 0),
    cost: turns.reduce((a, t) => a + t.stats.cost, 0),
  };
}

/** Other sessions in the Sessions table (and the traces from other sessions in the world). */
export const SESSIONS = [
  { id: SESSION_ID, ts: '2h ago', last: '1m ago', dur: '2h 17m', cost: '0.0109', tokens: [4.9, 3.7], traces: 3, user: USER_ID },
  { id: 'order-help-7730', ts: '2h ago', last: '2h ago', dur: '41.2s', cost: '0.0067', tokens: [3.1, 2.0], traces: 4, user: 'user-2210' },
  { id: 'returns-1188', ts: '3h ago', last: '3h ago', dur: '1m 12s', cost: '0.0088', tokens: [4.2, 2.6], traces: 5, user: 'user-0397' },
  { id: 'size-question-552', ts: '4h ago', last: '4h ago', dur: '18.6s', cost: '0.0024', tokens: [1.3, 0.6], traces: 2, user: 'user-1873' },
  { id: 'promo-code-3021', ts: '5h ago', last: '5h ago', dur: '26.3s', cost: '0.0031', tokens: [1.6, 0.9], traces: 2, user: 'user-0552' },
  { id: 'damaged-item-904', ts: '6h ago', last: '5h ago', dur: '24m 8s', cost: '0.0142', tokens: [6.8, 4.4], traces: 7, user: 'user-3348' },
  { id: 'address-change-61', ts: '8h ago', last: '8h ago', dur: '12.9s', cost: '0.0013', tokens: [0.8, 0.3], traces: 1, user: 'user-0915' },
];

/** Traces from other sessions, shown next to this session's traces in the world before they group. */
export const OTHER_TRACES: { session: string; turn: Turn }[] = [
  {
    session: 'order-help-7730',
    turn: {
      user: 'Where is my order?',
      time: 'Dec 03, 14:10',
      start: 0,
      end: 3.9,
      spans: [llm('track_order(order_id: "A-19920")', '1.20s', '1.0K', '0.0011'), tool('track_order', '{"state":"delivered"}', '180ms')],
      reply: [['It was delivered this morning.']],
      stats: { dur: '3.94s', tokens: 1900, cost: 0.0021 },
    },
  },
  {
    session: 'returns-1188',
    turn: {
      user: 'How do I return these shoes?',
      time: 'Dec 03, 13:40',
      start: 0,
      end: 5.1,
      spans: [
        llm('create_return_label(order_id: "A-20114")', '1.40s', '1.1K', '0.0013'),
        tool('create_return_label', '{"label_url":"…"}', '310ms'),
        llm('Here is your return label…', '2.10s', '1.3K', '0.0017'),
      ],
      reply: [['Here is your return label.']],
      stats: { dur: '5.12s', tokens: 2400, cost: 0.003 },
    },
  },
  {
    session: 'size-question-552',
    turn: {
      user: 'Does the jacket run small?',
      time: 'Dec 03, 12:55',
      start: 0,
      end: 3.2,
      spans: [llm('get_product(sku: "JKT-NAVY")', '1.10s', '0.9K', '0.0010'), tool('get_product', '{"fit":"true to size"}', '120ms')],
      reply: [['It fits true to size.']],
      stats: { dur: '3.18s', tokens: 1700, cost: 0.0019 },
    },
  },
];

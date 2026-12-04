/** Fictional demo data: an online store's support agent, one week of LLM spend. */

export const PROJECT = 'acme-support';
export const DASHBOARD = 'Weekly costs';
export const CHAT_TITLE = 'Weekly cost dashboard';

/** What the user asks for, typed into the agent's input. */
export const PROMPT = 'Show me cost per model this week, total spend and the priciest traces';
export const TYPE_CPS = 36;
/** The CTA slide's shorter version of the same request. */
export const CTA_PROMPT = 'Show me cost per model this week';

/** The agent's steps, in order (real tool names from lmnr-private's agent). */
export const STEPS: { kind: 'thought' | 'tool'; name: string }[] = [
  { kind: 'thought', name: 'thought' },
  { kind: 'tool', name: 'describe_tables' },
  { kind: 'tool', name: 'query_sql' },
  { kind: 'thought', name: 'thought' },
  { kind: 'tool', name: 'upsert_chart' },
];

/** The reply, after the steps fold away: "Added 4 charts to [Weekly costs]." + the list. */
export const REPLY_AFTER = 'total spend, daily cost per model, cost by model and the priciest traces.';

// ── One week of spend (Nov 27 – Dec 3) ─────────────────────────────────
export const DAYS = ['Nov 27', 'Nov 28', 'Nov 29', 'Nov 30', 'Dec 1', 'Dec 2', 'Dec 3'];

export const MODELS = [
  { name: 'claude-sonnet-5', total: 612.4, color: '#2f6dda', shape: [0.11, 0.12, 0.13, 0.14, 0.15, 0.18, 0.17] },
  { name: 'gpt-5.1', total: 389.12, color: '#7730e5', shape: [0.16, 0.15, 0.14, 0.15, 0.13, 0.14, 0.13] },
  { name: 'claude-haiku-5', total: 171.55, color: '#31ae80', shape: [0.12, 0.13, 0.15, 0.14, 0.16, 0.15, 0.15] },
  { name: 'gemini-3-flash', total: 111.53, color: '#d64644', shape: [0.14, 0.14, 0.15, 0.13, 0.14, 0.15, 0.15] },
] as const;

/** Daily cost per model; each row sums to the model's weekly total. */
export const DAILY: number[][] = MODELS.map((m) => {
  const sum = m.shape.reduce((a, b) => a + b, 0);
  return m.shape.map((w) => (m.total * w) / sum);
});

export const TOTAL = MODELS.reduce((a, m) => a + m.total, 0); // 1284.60

export const money = (v: number) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const TRACES = [
  { id: '7f3a91c2-4b0e-4d1a-9c55-2e8b61f0a7d3', span: 'refund-agent', cost: '4.8213', duration: '312.48' },
  { id: 'c09e5b71-8d2f-4a6b-b1e4-93f7a0c2d815', span: 'order-lookup', cost: '3.9407', duration: '241.07' },
  { id: '2d8f4e60-a1c3-47b9-8e02-5f6c9b13d7a4', span: 'refund-agent', cost: '3.5172', duration: '198.95' },
  { id: '91b6c3d8-5e7a-4f20-a9d1-0c4e8b2f6a57', span: 'billing-chat', cost: '2.8836', duration: '176.31' },
  { id: '5e1d7a94-c6b2-4e83-9f0a-b7d2e5c1a846', span: 'order-lookup', cost: '2.6091', duration: '154.62' },
  { id: 'a4c82f13-7b9d-4c5e-8a61-d3e0f9b2c718', span: 'returns-agent', cost: '2.3375', duration: '139.80' },
];

/** The SQL the agent wrote for "Cost per model", as the editor shows it (Advanced mode). */
export const SQL = `SELECT
    toStartOfInterval(start_time, toInterval(1, {interval_unit:String})) AS time,
    model,
    sum(total_cost) AS cost
FROM spans
WHERE span_type = 'LLM'
    AND start_time >= {start_time:DateTime64}
    AND start_time <= {end_time:DateTime64}
GROUP BY time, model
ORDER BY time`;

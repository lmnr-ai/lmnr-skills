import { Columns3, Layers, ListFilter, Search } from 'lucide-react';
import { INTER } from '../fonts';
import { SpanIcon } from './SpanIcon';
import { C } from './theme';

/**
 * The traces page under the trace side panel (traces/traces.tsx, traces-table/): tabs, filter bar, search, the
 * traces chart and the table. Card coordinates; only its left part is ever uncovered.
 */
const ROWS = [
  "Where is my refund for order #4821? It's been two weeks.",
  'Can I change the delivery address on order #4790?',
  'My discount code SAVE15 is not working at checkout.',
  'Do you ship to Canada, and how long does it take?',
  'I was charged twice for the same order.',
  'How do I return shoes that are too small?',
  'Is the blue rain jacket back in stock in size M?',
  'Cancel my subscription, please.',
  'Where can I find my invoice for October?',
  'The package says delivered but I never got it.',
  'Can I pay with PayPal?',
  'My order arrived damaged. What should I do?',
];
const BARS = [3, 5, 4, 7, 6, 9, 8, 11, 7, 10, 12, 9, 13, 11, 14, 12];

const Btn = ({ children }: { children: React.ReactNode }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 6, height: 28, padding: '0 10px', borderRadius: 6, border: `1px solid ${C.divider}`, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>{children}</span>
);

export function TracesPage() {
  return (
    <div style={{ position: 'absolute', left: 0, top: 48, width: 720, bottom: 0, padding: '0 14px', boxSizing: 'border-box', fontFamily: INTER, color: C.fg, fontSize: 13 }}>
      <div style={{ display: 'inline-flex', height: 30, boxSizing: 'border-box', padding: 3, borderRadius: 8, background: C.s450 }}>
        {['Traces', 'Spans', 'Sessions'].map((it, i) => (
          <span key={it} style={{ display: 'flex', alignItems: 'center', padding: '0 9px', borderRadius: 6, fontSize: 12, fontWeight: 500, color: i === 0 ? C.fg : C.fg2, background: i === 0 ? C.bg : undefined }}>{it}</span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        <Btn><ListFilter size={14} /> Add filter</Btn>
        <Btn><Columns3 size={14} /> Columns</Btn>
        <Btn><Layers size={14} /> Default view</Btn>
        <Btn>1d</Btn>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 32, marginTop: 10, padding: '0 10px', borderRadius: 6, border: `1px solid ${C.divider}`, background: C.e1, color: C.muted, fontSize: 12 }}>
        <Search size={14} /> Search by root span name, tokens, tags, full text and more...
      </div>
      <div style={{ marginTop: 10, height: 150, border: `1px solid ${C.divider}`, borderRadius: 8, display: 'flex', alignItems: 'flex-end', gap: 14, padding: '0 16px 26px 44px', boxSizing: 'border-box', position: 'relative' }}>
        {/* traces-chart: stacked success / error counts */}
        {BARS.map((h, i) => (
          <span key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {i % 5 === 2 && <span style={{ height: 7, background: 'hsl(0 72% 60%)', borderRadius: '2px 2px 0 0' }} />}
            <span style={{ height: h * 7, background: 'hsl(158 64% 52%)', borderRadius: i % 5 === 2 ? 0 : '2px 2px 0 0' }} />
          </span>
        ))}
        <span style={{ position: 'absolute', left: 12, bottom: 8, fontSize: 11, color: C.muted }}>Total: 1,284</span>
      </div>
      <div style={{ marginTop: 10, border: `1px solid ${C.divider}`, borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ display: 'flex', height: 34, alignItems: 'center', color: C.fg2, fontSize: 12, fontWeight: 500, borderBottom: `1px solid ${C.divider}` }}>
          <span style={{ width: 36 }} />
          <span style={{ width: 150 }}>Root span</span>
          <span>Input</span>
        </div>
        {ROWS.map((r, i) => (
          <div key={i} style={{ display: 'flex', height: 38, alignItems: 'center', borderBottom: `1px solid ${C.divider}`, background: i === 0 ? C.e1 : undefined }}>
            <span style={{ width: 36, display: 'grid', placeItems: 'center' }}>
              <span style={{ width: 3, height: 22, borderRadius: 2, background: i === 4 ? C.redIcon : 'transparent' }} />
            </span>
            <span style={{ width: 150, flex: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
              <SpanIcon s={{ kind: 'DEFAULT' }} size={22} icon={16} />
              support-agent
            </span>
            <span style={{ color: C.fg2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

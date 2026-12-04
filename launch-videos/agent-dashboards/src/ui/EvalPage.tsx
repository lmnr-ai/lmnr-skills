import { ArrowRight, Check, ChevronDown, Columns3, Ellipsis, ListFilter, Search, Share2, SlidersHorizontal, Database } from 'lucide-react';
import { EVAL_CASES, EVAL_NAME, PASSED_BEFORE } from '../data';
import { ease, prog, rand } from '../lib/anim';
import { T } from '../timeline';
import { Btn, Shell } from './Shell';
import { C } from './theme';

const Select = ({ name, ts }: { name: string; ts: string }) => (
  <div
    style={{
      height: 28,
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '0 8px',
      border: `1px solid ${C.s450}`,
      borderRadius: 6,
      fontSize: 12,
      color: C.fg,
    }}
  >
    <span>{name}</span>
    <span style={{ color: C.fg2 }}>{ts}</span>
    <ChevronDown size={14} color={C.muted} />
  </div>
);

function ScoreItem({ name, before, after, p, first }: { name: string; before: number; after: number; p: number; first?: boolean }) {
  const v = before + (after - before) * p;
  return (
    <div style={{ minWidth: 140, display: 'flex', flexDirection: 'column', gap: 6, padding: '0 16px', borderLeft: first ? undefined : `1px solid ${C.fg6}` }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>{name}</span>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 36, fontWeight: 500, lineHeight: 1, letterSpacing: -0.4, color: C.muted }}>{before.toFixed(2)}</span>
        <ArrowRight size={16} color={C.muted} style={{ alignSelf: 'center' }} />
        <span style={{ fontSize: 36, fontWeight: 500, lineHeight: 1, letterSpacing: -0.4, color: C.fg }}>{v.toFixed(2)}</span>
        <span style={{ fontSize: 12, color: C.success, opacity: prog(p, 0.6, 0.4) }}>▲ +{(after - before).toFixed(2)}</span>
      </div>
    </div>
  );
}

const COLS = [
  { label: 'Status', w: 104 },
  { label: 'Index', w: 64 },
  { label: 'Data', w: 372 },
  { label: 'Target', w: 210 },
  { label: 'Output', w: 248 },
  { label: 'Duration', w: 96 },
  { label: 'refund_policy', w: 154 },
  { label: 'order_lookup_first', w: 160 },
];

const OUTPUTS = [
  'lookup_order → issue_refund',
  'Could you share your order number?',
  'lookup_order → issue_refund',
  'Could you share your order number?',
  'lookup_order → already refunded',
  'lookup_order → not your order',
  'lookup_order → issue_refund',
  'lookup_order → refund pending',
  'Could you share your order number?',
];

function ScoreCell({ was, p }: { was: boolean; p: number }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontVariantNumeric: 'tabular-nums' }}>
      <span style={{ color: C.success }}>{was ? '1' : '0'}</span>
      <ArrowRight size={12} color={C.muted} />
      <span style={{ color: C.blueText, opacity: p }}>1</span>
      {!was && <span style={{ color: C.fg2, fontSize: 12, opacity: p }}>▲(100%)</span>}
    </span>
  );
}

function Table({ t }: { t: number }) {
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', height: 40, background: C.s300, borderRadius: '4px 4px 0 0', fontSize: 12, color: C.fg2 }}>
        {COLS.map((c) => (
          <span key={c.label} style={{ width: c.w, paddingLeft: 16, boxSizing: 'border-box', flex: 'none' }}>
            {c.label}
          </span>
        ))}
      </div>
      {EVAL_CASES.slice(0, 10).map((row, i) => {
        const a = prog(t, T.evalRows + i * 0.06, 0.3, ease.out);
        const p = prog(t, T.evalRows + 0.5 + i * 0.09, 0.25);
        const was = PASSED_BEFORE.has(i);
        const cells = [
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: C.fg2 }}>
            <Check size={14} color={C.success} /> Success
          </span>,
          <span style={{ color: C.muted }}>{i}</span>,
          <span style={{ color: C.fg2 }}>{`{"message": "${row.input}"}`}</span>,
          <span style={{ color: C.fg2 }}>{`"${row.expected}"`}</span>,
          <span style={{ color: C.fg2 }}>{`"${OUTPUTS[i % OUTPUTS.length]}"`}</span>,
          <span style={{ color: C.fg2, fontVariantNumeric: 'tabular-nums' }}>{(2.1 + rand(i) * 3.4).toFixed(2)}s</span>,
          <ScoreCell was={was} p={p} />,
          <ScoreCell was={was || i === 3} p={p} />,
        ];
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 41,
              boxSizing: 'border-box',
              borderBottom: `1px solid ${C.s450}`,
              fontSize: 14,
              opacity: a,
            }}
          >
            {cells.map((cell, k) => (
              <span
                key={k}
                style={{ width: COLS[k].w, flex: 'none', boxSizing: 'border-box', padding: '0 16px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
              >
                {cell}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function EvalPage({ t }: { t: number }) {
  const o = prog(t, T.evalPageIn, 0.3, ease.out);
  const p = prog(t, T.evalBars, 1.2, ease.out);
  return (
    <Shell
      crumbs={['evaluations', EVAL_NAME]}
      header={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, marginLeft: 4 }}>
          <span style={{ color: C.fg2, opacity: 0.4 }}>/</span>
          <Select name="before-fix" ts="Dec 1, 14:05" />
          <ArrowRight size={16} color={C.fg2} />
          <Select name="after-fix" ts="Dec 1, 14:32" />
          <Btn variant="outline">Reset</Btn>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: C.fg2, marginRight: 8 }}>
            <Database size={14} /> refund-verification
          </span>
          <Btn variant="secondary">
            <Share2 size={14} /> Share
          </Btn>
          <Btn variant="secondary" style={{ width: 28, padding: 0 }}>
            <Ellipsis size={14} />
          </Btn>
        </div>
      }
    >
      <div style={{ position: 'absolute', left: 16, right: 16, top: 56, opacity: o }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <Btn variant="outline" style={{ background: C.s300, color: C.fg2 }}>
            <SlidersHorizontal size={14} /> Scores
          </Btn>
          <Btn variant="outline" style={{ background: C.s300, color: C.fg, gap: 8 }}>
            Average <ChevronDown size={14} color={C.muted} />
          </Btn>
        </div>
        <div style={{ display: 'flex', marginTop: 16, padding: '0 -8px' }}>
          <ScoreItem first name="refund_policy" before={0.17} after={1} p={p} />
          <ScoreItem name="order_lookup_first" before={0.25} after={1} p={prog(t, T.evalBars + 0.2, 1.2, ease.out)} />
          <ScoreItem name="pass_rate" before={0.17} after={1} p={prog(t, T.evalBars + 0.4, 1.2, ease.out)} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 24 }}>
          <Btn variant="outline">
            <ListFilter size={14} /> Filters
          </Btn>
          <Btn variant="outline">
            <Columns3 size={14} /> Columns
          </Btn>
          <div
            style={{
              flex: 1,
              height: 28,
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '0 8px',
              border: `1px solid ${C.s450}`,
              borderRadius: 6,
              fontSize: 12,
              color: C.muted,
            }}
          >
            <Search size={14} /> Search in data, targets, scores and spans...
          </div>
        </div>
        <Table t={t} />
      </div>
    </Shell>
  );
}

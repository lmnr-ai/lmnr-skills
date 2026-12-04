import { CalendarDays, ChevronDown, Columns2, Layers, ListFilter, RefreshCw, Search } from 'lucide-react';
import { SESSIONS } from '../data';
import { ease, prog } from '../lib/anim';
import { T } from '../timeline';
import { Btn, Shell, Tabs } from './Shell';
import { C, MONO_UI } from './theme';

/** Traces page, Sessions tab (components/traces/sessions-table): one row per session. */
export const TABLE = { x: 16, top: 180, head: 32, rowH: 37, w: 1408 };
const COLS = [
  { label: 'ID', w: 210 },
  { label: 'Timestamp', w: 150 },
  { label: 'Last activity', w: 150 },
  { label: 'Duration', w: 120 },
  { label: 'Cost', w: 120 },
  { label: 'Tokens', w: 220 },
  { label: 'Traces', w: 100 },
  { label: 'User ID', w: 200 },
];

export const sessionRowCenter = (i: number) => ({ x: TABLE.x + 110, y: TABLE.top + TABLE.head + i * TABLE.rowH + TABLE.rowH / 2 });

export function SessionsPage({ t }: { t: number }) {
  const hover = t > T.clickSession - 0.45 && t < T.clickSession + 0.2 ? 1 : 0;
  const sel = prog(t, T.clickSession, 0.12, ease.out);
  return (
    <Shell crumbs={['traces']}>
      <div style={{ position: 'absolute', left: 16, top: 56 }}>
        <Tabs items={['Traces', 'Spans', 'Sessions']} active={2} />
      </div>
      <div style={{ position: 'absolute', left: 16, top: 96, display: 'flex', gap: 8 }}>
        <Btn variant="outline">
          <ListFilter size={14} /> Add filter
        </Btn>
        <Btn variant="outline">
          <Columns2 size={14} /> Columns
        </Btn>
        <Btn variant="outline">
          <Layers size={14} /> Default view <ChevronDown size={14} />
        </Btn>
        <Btn variant="outline" style={{ gap: 8 }}>
          <span style={{ background: C.e2, borderRadius: 4, padding: '2px 6px' }}>24h</span>
          <span style={{ color: C.fg2, fontWeight: 400 }}>Dec 2, 4:21 PM - Dec 3, 4:21 PM</span>
          <CalendarDays size={14} color={C.fg2} />
        </Btn>
        <Btn variant="outline">
          <RefreshCw size={14} /> Refresh
        </Btn>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          top: 134,
          height: 32,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 10px',
          border: `1px solid ${C.s450}`,
          borderRadius: 6,
          background: C.s300,
          fontSize: 13,
          color: C.muted,
        }}
      >
        <Search size={14} /> Search by session ID, duration, cost, tokens and more...
        <span style={{ marginLeft: 'auto', fontSize: 11 }}>⌘K</span>
      </div>
      <div style={{ position: 'absolute', left: TABLE.x, top: TABLE.top, width: TABLE.w, border: `1px solid ${C.s450}`, borderRadius: 6, overflow: 'hidden' }}>
        <div style={{ display: 'flex', height: TABLE.head, alignItems: 'center', background: C.s300, borderBottom: `1px solid ${C.s450}`, fontSize: 13, color: C.fg2 }}>
          {COLS.map((c) => (
            <div key={c.label} style={{ width: c.w, padding: '0 16px', boxSizing: 'border-box' }}>
              {c.label}
            </div>
          ))}
        </div>
        {SESSIONS.map((s, i) => {
          const bg = i === 0 ? (sel > 0 ? `rgba(255,255,255,${0.1 * sel})` : hover ? C.e1 : undefined) : undefined;
          const cells = [
            <span style={{ fontFamily: MONO_UI, fontSize: 13 }}>{s.id}</span>,
            s.ts,
            s.last,
            s.dur,
            s.cost,
            <span>
              {s.tokens[0]}K → {s.tokens[1]}K <span style={{ color: C.muted }}>/ {(s.tokens[0] + s.tokens[1]).toFixed(1)}K</span>
            </span>,
            s.traces,
            <span style={{ fontFamily: MONO_UI, fontSize: 13 }}>{s.user}</span>,
          ];
          return (
            <div
              key={s.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                height: TABLE.rowH,
                boxSizing: 'border-box',
                borderBottom: i < SESSIONS.length - 1 ? `1px solid ${C.s450}` : undefined,
                fontSize: 14,
                color: C.fg,
                background: bg,
                opacity: t >= T.rowsIn + i * T.rowGap ? 1 : 0, // one at a time, each a hard cut
              }}
            >
              {cells.map((cell, k) => (
                <div key={k} style={{ width: COLS[k].w, padding: '0 16px', boxSizing: 'border-box', whiteSpace: 'nowrap' }}>
                  {cell}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </Shell>
  );
}

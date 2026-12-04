import { ChartBar, ChartColumn, ChartLine, ChevronsUpDown, Ellipsis, GripVertical, Hash, Play, Table2, type LucideIcon } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { DASHBOARD, SQL } from '../data';
import { MONO } from '../fonts';
import { BarChart, LineChart } from './Charts';
import { PageHeader } from './DashboardPage';
import { overlayBg, type ClickState } from './Cursor';
import { C, L, SQLC } from './theme';

// components/dashboards/editor: the chart editor's two panes inside the page's px-4 pb-4.
const BOX = { x0: L.page.x0 + 16, x1: L.page.x1 - 16, y0: L.card.y0 + 1 + L.header, y1: L.card.y1 - 1 - 16 };
const SPLIT = Math.round((BOX.x0 + BOX.x1) / 2);
const PAD = 24; // xl:p-6
const SET = { x: BOX.x0 + PAD, w: SPLIT - BOX.x0 - 2 * PAD };
const TYPE_Y = BOX.y0 + PAD + 32 + 20 + 56 + 20; // tabs, name field, then the Type field
const TYPE_W = (SET.w - 4 * 8) / 5;

/** fields/ChartTypeField.tsx order. */
const TYPES: [LucideIcon, string][] = [
  [ChartLine, 'Line'],
  [ChartColumn, 'Bar'],
  [ChartBar, 'Horizontal'],
  [Table2, 'Table'],
  [Hash, 'Value'],
];

/** Centre of a chart-type button, screen coordinates. */
export const typeButton = (i: number) => ({ x: SET.x + i * (TYPE_W + 8) + TYPE_W / 2, y: TYPE_Y + 20 + 33 });

/** The editor's useful frame: type buttons, SQL and the preview card. */
export const EDITOR_FRAME = { x: (BOX.x0 + BOX.x1) / 2, y: 440 };

const label: CSSProperties = { fontSize: 12, fontWeight: 600, color: C.fg, lineHeight: '16px' };
const field: CSSProperties = { height: 36, boxSizing: 'border-box', border: `1px solid ${C.s450}`, borderRadius: 6, padding: '0 12px', display: 'flex', alignItems: 'center', fontSize: 14, color: C.fg };

// ── SQL highlighting (components/sql/utils.ts sqlSyntaxHighlightStyle + parameter-highlight.ts) ──
const KEYWORDS = new Set(['SELECT', 'AS', 'FROM', 'WHERE', 'AND', 'GROUP', 'BY', 'ORDER']);
function Sql({ text }: { text: string }) {
  const parts = text.split(/(\{[a-z_]+:[A-Za-z0-9]+\}|'[^']*'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+\b)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        if (p.startsWith('{'))
          return (
            <span key={i} style={{ color: C.primary, background: 'rgba(208,117,78,0.12)', borderRadius: 3, boxShadow: '0 0 0 1px rgba(208,117,78,0.25)' }}>
              {p}
            </span>
          );
        let color = SQLC.text;
        if (p.startsWith("'")) color = SQLC.string;
        else if (/^\d+$/.test(p)) color = SQLC.number;
        else if (KEYWORDS.has(p)) color = SQLC.keyword;
        else if (/^[A-Za-z_]/.test(p)) color = SQLC.ident;
        return (
          <span key={i} style={{ color }}>
            {p}
          </span>
        );
      })}
    </>
  );
}

function ColumnSelect({ name, value, type }: { name: string; value: string; type: string }) {
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <span style={label}>{name}</span>
      <div style={{ ...field, height: 32, fontSize: 13, justifyContent: 'space-between' }}>
        <span>
          {value} <span style={{ color: C.muted, marginLeft: 4 }}>{type}</span>
        </span>
        <ChevronsUpDown size={14} color={C.muted} />
      </div>
    </div>
  );
}

function Settings({ type, bar }: { type: number; bar: ClickState }) {
  return (
    <div style={{ position: 'absolute', left: SET.x, top: BOX.y0 + PAD, width: SET.w, display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* editor-mode-tabs.tsx: Standard | Advanced (the agent's charts open in Advanced) */}
      <div style={{ display: 'flex', width: 320, height: 32, boxSizing: 'border-box', padding: 3, borderRadius: 8, background: C.s450 }}>
        {['Standard', 'Advanced'].map((m, i) => (
          <span key={m} style={{ flex: 1, display: 'grid', placeItems: 'center', borderRadius: 6, fontSize: 12, fontWeight: 500, color: i === 1 ? C.fg : C.fg2, background: i === 1 ? C.bg : 'transparent' }}>
            {m}
          </span>
        ))}
      </div>
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={label}>Chart Name</span>
        <div style={field}>Cost per model</div>
      </div>
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={label}>Type</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 8 }}>
          {TYPES.map(([Icon, name], i) => {
            const on = i === type;
            return (
              <div
                key={name}
                style={{
                  height: 66,
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 6,
                  padding: '12px 10px',
                  borderRadius: 6,
                  border: `1px solid ${on ? C.primary : C.s450}`,
                  background: on ? 'rgba(208,117,78,0.1)' : C.bg,
                  color: on ? C.primary : C.muted,
                  fontSize: 12,
                  fontWeight: 500,
                  backgroundImage: i === 1 ? `linear-gradient(${overlayBg(bar)}, ${overlayBg(bar)})` : undefined,
                }}
              >
                <Icon size={20} />
                <span style={{ width: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</span>
              </div>
            );
          })}
        </div>
      </div>
      {/* freeform-sql-field.tsx */}
      <div style={{ display: 'grid', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 20 }}>
          <span style={label}>SQL</span>
          <Ellipsis size={16} color={C.muted} />
        </div>
        <div style={{ position: 'relative', minHeight: 300, boxSizing: 'border-box', border: `1px solid ${C.s450}`, borderRadius: 4, background: C.bg, padding: '6px 8px', fontFamily: MONO, fontVariantLigatures: 'none', fontSize: 13, lineHeight: '20px', whiteSpace: 'pre-wrap', wordBreak: 'normal', overflowWrap: 'anywhere' }}>
          <Sql text={SQL} />
          <span style={{ position: 'absolute', right: 8, bottom: 8, display: 'inline-flex', alignItems: 'center', gap: 4, height: 28, padding: '0 10px', borderRadius: 6, background: 'rgba(208,117,78,0.9)', border: '1px solid rgba(255,255,255,0.25)', color: '#eee', fontFamily: 'inherit', fontSize: 12, fontWeight: 500, boxShadow: '0 2px 6px rgba(0,0,0,.4)' }}>
            <Play size={14} /> Run
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, borderTop: `1px solid ${C.s450}`, paddingTop: 20 }}>
        <ColumnSelect name="X axis" value="time" type="string" />
        <ColumnSelect name="Y axis" value="cost" type="number" />
        <ColumnSelect name="Break down by" value="model" type="string" />
      </div>
    </div>
  );
}

function Footer() {
  const btn = (children: ReactNode, primary: boolean): ReactNode => (
    <span style={{ height: 32, padding: '0 12px', display: 'inline-flex', alignItems: 'center', borderRadius: 6, fontSize: 14, fontWeight: 500, boxSizing: 'border-box', border: primary ? '1px solid rgba(255,255,255,0.25)' : `1px solid ${C.s550}`, background: primary ? 'rgba(208,117,78,0.9)' : 'transparent', color: C.fg }}>{children}</span>
  );
  return (
    <div style={{ position: 'absolute', left: BOX.x0 + 1, width: SPLIT - BOX.x0 - 1, top: BOX.y1 - 57, height: 56, boxSizing: 'border-box', borderTop: `1px solid ${C.s450}`, background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, padding: '0 24px' }}>
      {btn('Cancel', false)}
      {btn('Update', true)}
    </div>
  );
}

/** chart-preview-pane.tsx: time range above a 3:2 card, centred in the pane. */
function Preview({ type, grow }: { type: number; grow: number }) {
  const w = BOX.x1 - SPLIT - 2 * PAD;
  const h = (w * 2) / 3;
  const top = BOX.y0 + (BOX.y1 - BOX.y0 - (28 + 12 + h)) / 2;
  return (
    <div style={{ position: 'absolute', left: SPLIT + PAD, top, width: w, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, height: 28 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1, height: 28, padding: '0 8px', border: `1px solid ${C.s550}`, borderRadius: 6, fontSize: 12, fontWeight: 500, color: C.fg2, overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <span style={{ background: C.e2, borderRadius: 4, padding: '1px 5px', fontSize: 11, color: C.fg }}>7d</span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>Nov 27, 12:00 AM - Dec 4, 12:00 AM</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: '0 8px', border: `1px solid ${C.s550}`, borderRadius: 6, fontSize: 12, fontWeight: 500, color: C.fg, whiteSpace: 'nowrap' }}>
          By day <ChevronsUpDown size={12} color={C.muted} />
        </span>
      </div>
      <div style={{ width: w, height: h, boxSizing: 'border-box', border: `1px solid ${C.s450}`, borderRadius: 8, background: C.s300, padding: 16, boxShadow: '0 1px 2px rgba(0,0,0,.3)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 18, fontWeight: 500, color: C.fg2, marginBottom: 8, lineHeight: '26px' }}>Cost per model</div>
        {type === 0 ? <LineChart w={w - 34} h={h - 34 - 34} /> : <BarChart w={w - 34} h={h - 34 - 34} grow={grow} />}
      </div>
    </div>
  );
}

/** The chart editor for "Cost per model": settings and SQL on the left, the preview on the right. */
export function EditorPage({ type, bar, grow }: { type: number; bar: ClickState; grow: number }) {
  return (
    <>
      <PageHeader crumbs={['Dashboards', DASHBOARD, 'Cost per model']} />
      <div style={{ position: 'absolute', left: BOX.x0, top: BOX.y0, width: BOX.x1 - BOX.x0, height: BOX.y1 - BOX.y0, boxSizing: 'border-box', border: `1px solid ${C.s450}`, borderRadius: 8, overflow: 'hidden' }} />
      <div style={{ position: 'absolute', left: SPLIT, top: BOX.y0 + 1, width: 1, height: BOX.y1 - BOX.y0 - 2, background: C.s450 }}>
        {/* ResizableHandle withHandle */}
        <span style={{ position: 'absolute', left: -6, top: (BOX.y1 - BOX.y0) / 2 - 8, width: 12, height: 16, borderRadius: 3, background: C.s450, display: 'grid', placeItems: 'center', color: C.muted }}>
          <GripVertical size={10} />
        </span>
      </div>
      <div style={{ position: 'absolute', left: BOX.x0 + 1, top: BOX.y0 + 1, width: SPLIT - BOX.x0 - 1, height: BOX.y1 - BOX.y0 - 2, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: -BOX.x0 - 1, top: -BOX.y0 - 1 }}>
          <Settings type={type} bar={bar} />
        </div>
      </div>
      <Footer />
      <Preview type={type} grow={grow} />
    </>
  );
}

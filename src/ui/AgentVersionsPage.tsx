import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Database,
  FlaskConical,
  GitBranch,
  GitFork,
  GitPullRequest,
  Info,
  LayoutDashboard,
  PanelLeft,
  Pen,
  Pencil,
  PlayCircle,
  Radio,
  Rows4,
  Settings,
  SquarePlus,
  SquareTerminal,
  type LucideIcon,
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { AGENT, AGENTS, BUCKETS, CHART, CHART_MAX, DAYS, NAV, NEW_TOOL, NEW_TOOL_TEXT, RANGE, TOOLS, vColor, VERSIONS, type Version } from '../data';
import { INTER, MONO } from '../fonts';
import { ease, lerp, prog } from '../lib/anim';
import { C, L, LINE, MONO_CH, SCREEN, wrap } from './theme';

/**
 * The Agent versions page (lmnr-private frontend/components/agent-versions), drawn on the 1440×900 screen:
 * project sidebar, "agent versions" header, Agents sidebar, then the agent: title, definition, traces-per-version
 * chart and the version timeline. Heights are fixed so camera and cursor targets can be computed (see `PAGE`).
 */

export type PageState = {
  agentsAt: number; // the Agents list fills in, one by one (hard cut)
  chartAt: number; // bars grow
  versionsAt: number; // version rows, one by one (hard cut)
  listGap: number;
  expand: number; // v3 open, 0–1
  scroll: number; // content scroll, px
  hoverV3: number;
  pressV3: number;
  /** Hover on v3's PR link (group-hover: foreground + underline). */
  prHover?: number;
};

// ── Fixed geometry ──────────────────────────────────────────────────────
const BODY_W = L.x1 - L.bodyX; // version card body
const DETAILS_W = BODY_W - 16; // px-2
const DIFF_COLS = Math.floor(((DETAILS_W - 2) / 2 - 60) / MONO_CH);
const TOOL_COLS = Math.floor(((DETAILS_W - 2 - 24) / 2 - 60) / MONO_CH);

type Row = { kind: 'collapsed'; count: number } | { kind: 'line'; l?: [number, string]; r?: [number, string]; tone?: 'add' };

/** v2 → v3 system prompt, as SplitDiffView collapses it (one leading unchanged line folded). */
const V3 = VERSIONS[0];
const PROMPT_ROWS: Row[] = [
  { kind: 'collapsed', count: 1 },
  ...[1, 2, 3].map((i): Row => ({ kind: 'line', l: [i + 1, V3.prompt[i]], r: [i + 1, V3.prompt[i]] })),
  { kind: 'line', r: [5, V3.prompt[4]], tone: 'add' },
  { kind: 'line', l: [5, V3.prompt[5]], r: [6, V3.prompt[5]] },
];
const TOOL_ROWS: Row[] = NEW_TOOL_TEXT.map((text, i) => ({ kind: 'line', r: [i + 1, text], tone: 'add' }));

const rowLines = (r: Row, cols: number) =>
  r.kind === 'collapsed' ? 0 : Math.max(r.l ? wrap(r.l[1], cols).length : 1, r.r ? wrap(r.r[1], cols).length : 1);
const rowsH = (rows: Row[], cols: number) => rows.reduce((h, r) => h + (r.kind === 'collapsed' ? 4 + LINE : rowLines(r, cols) * LINE), 0);
const diffH = (rows: Row[], cols: number) => 2 + 32 + 1 + rowsH(rows, cols);

const FIELD = 22 + 6; // label row + gap-1.5
const SP_H = FIELD + diffH(PROMPT_ROWS, DIFF_COLS);
const TOOL_ROW_H = 28 + diffH(TOOL_ROWS, TOOL_COLS) + 8;
const TOOLS_H = FIELD + 2 + TOOL_ROW_H + 1 + 28;
/** Offsets inside v3's opened details. */
const D = (() => {
  const models = 16;
  const releases = models + 48 + 16;
  const prompt = releases + 48 + 16;
  const tools = prompt + SP_H + 16;
  return { models, releases, prompt, tools, h: tools + TOOLS_H };
})();
const ROW_H = 50; // collapsed trigger: py-1.5 + title + time
const SOURCE_H = 32;

/** Version cards (newest first) at the given openness of v3: top y (scroll 0) and height. */
function cards(expand: number) {
  let y = L.versionsY;
  return VERSIONS.map((v, i) => {
    const h = ROW_H + (i === 0 ? D.h * expand : 0) + (v.pr ? SOURCE_H : 0) + 24;
    const c = { y, h };
    y += h;
    return c;
  });
}

/** Screen-space targets for camera and cursor (content scrolled by `scroll`). */
export const PAGE = {
  agentsList: { x: 365, y: 115 },
  title: { x: 640, y: 80 },
  chart: { x0: L.x0, y0: L.chartY, x1: L.x1, y1: L.chartY + L.chartH },
  v3Row: (scroll = 0) => ({ x: 760, y: L.versionsY + 18 - scroll }),
  v3Dot: (scroll = 0) => ({ x: L.x0 + 11, y: L.versionsY + 18 - scroll }),
  details: (key: 'models' | 'releases' | 'prompt' | 'tools', scroll = 0) => L.versionsY + ROW_H + D[key] - scroll,
  promptH: SP_H,
  toolsH: TOOLS_H,
  pr: (scroll = 0) => ({ x: L.bodyX + 140, y: L.versionsY + ROW_H + D.h + 12 + 10 - scroll }),
  versionsH: (expand: number) => cards(expand).reduce((h, c) => h + c.h, 0),
};

// ── Small pieces ────────────────────────────────────────────────────────
const NAV_ICONS: Record<string, LucideIcon | null> = {
  Agent: null,
  Dashboards: LayoutDashboard,
  Traces: Rows4,
  Signals: Radio,
  'SQL editor': SquareTerminal,
  'Agent versions': GitBranch,
  Evaluations: FlaskConical,
  Datasets: Database,
  Labeling: Pen,
  Playgrounds: PlayCircle,
  Debugger: GitFork,
  Settings: Settings,
};

/** Laminar Agent's mark (components/agent/laminar-mark-icon): the near-closed ring. */
const AgentMark = () => (
  <svg width={16} height={16} viewBox="0 0 30 30">
    <path d="M29 15C29 7.26801 22.732 1 15 1C7.26801 1 1 7.26801 1 15C1 22.732 7.26801 29 15 29C16.8144 29 18.5482 28.6549 20.1392 28.0266" fill="none" stroke={C.fg} strokeWidth={2.4} />
  </svg>
);

function ProjectSidebar() {
  let y = 61;
  const items: ReactNode[] = [];
  NAV.forEach((g, gi) => {
    if (g.group) {
      y += gi === 0 ? 0 : 24;
      items.push(
        <div key={g.group} style={{ position: 'absolute', left: 20, top: y, fontSize: 13, color: C.muted, lineHeight: '32px' }}>
          {g.group}
        </div>,
      );
      y += 32;
    }
    g.items.forEach((name) => {
      const Icon = NAV_ICONS[name];
      const active = name === 'Agent versions';
      items.push(
        <div
          key={name}
          style={{
            position: 'absolute',
            left: 12,
            top: y + 1,
            width: 192,
            height: 30,
            borderRadius: 6,
            background: active ? C.s450 : 'transparent',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0 8px',
            boxSizing: 'border-box',
            fontSize: 14,
            color: C.fg,
          }}
        >
          {Icon ? <Icon size={16} strokeWidth={1.75} /> : <AgentMark />}
          <span>{name}</span>
          {name === 'Agent versions' && <sup style={{ fontSize: 9, color: C.primary, marginLeft: -6, marginTop: -8 }}>beta</sup>}
        </div>,
      );
      y += 32;
    });
  });
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: L.navW, height: SCREEN.h }}>
      <div style={{ position: 'absolute', left: 20, top: 18, display: 'flex', alignItems: 'center', gap: 6, fontSize: 15, fontWeight: 500, color: C.fg }}>
        acme <ChevronDown size={14} color={C.fg2} />
      </div>
      <Bell size={16} color={C.fg2} strokeWidth={1.75} style={{ position: 'absolute', left: 184, top: 22 }} />
      {items}
    </div>
  );
}

const Skeleton = ({ x, y, w, h, o }: { x: number; y: number; w: number; h: number; o: number }) =>
  o > 0 ? <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 6, background: C.e1, opacity: o }} /> : null;

const Badge = ({ children }: { children: ReactNode }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      height: 20,
      boxSizing: 'border-box',
      padding: '0 10px',
      borderRadius: 6,
      border: `1px solid ${C.s550}`,
      fontFamily: MONO,
      fontSize: 12,
      color: C.muted,
    }}
  >
    {children}
  </span>
);

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ minHeight: 22, display: 'flex', alignItems: 'center', fontSize: 12, fontWeight: 500, color: C.muted }}>{label}</div>
      {children}
    </div>
  );
}

function Side({ side, tone, cols, lines }: { side?: [number, string]; tone?: 'add'; cols: number; lines: number }) {
  const text = side ? wrap(side[1], cols) : [];
  return (
    <div
      style={{
        display: 'flex',
        minWidth: 0,
        height: lines * LINE,
        background: !side ? 'rgba(33,33,33,0.4)' : tone === 'add' ? 'rgba(54,211,153,0.1)' : undefined,
        color: tone === 'add' ? C.successText : C.muted,
      }}
    >
      <span style={{ width: 48, flexShrink: 0, paddingRight: 12, boxSizing: 'border-box', textAlign: 'right', opacity: 0.5 }}>{side?.[0] ?? ''}</span>
      <span style={{ flex: 1, whiteSpace: 'pre' }}>{text.join('\n')}</span>
    </div>
  );
}

/** SplitDiffView: labels row, then side-by-side rows; long lines wrap. */
function Diff({ rows, cols, oldLabel, newLabel, reveal = 1 }: { rows: Row[]; cols: number; oldLabel: string; newLabel: string; reveal?: number }) {
  return (
    <div style={{ borderRadius: 6, border: `1px solid ${C.border}`, background: C.e05, overflow: 'hidden', fontFamily: MONO, fontSize: 12, lineHeight: `${LINE}px` }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: 32, borderBottom: `1px solid ${C.border}`, color: C.muted, fontFamily: INTER, fontWeight: 500 }}>
        <div style={{ padding: '0 12px', display: 'flex', alignItems: 'center' }}>{oldLabel}</div>
        <div style={{ padding: '0 12px', display: 'flex', alignItems: 'center', borderLeft: `1px solid ${C.border}` }}>{newLabel}</div>
      </div>
      {rows.map((r, i) =>
        r.kind === 'collapsed' ? (
          <div key={i} style={{ padding: '2px 12px', fontStyle: 'italic', color: 'rgba(133,133,133,0.6)', background: 'rgba(33,33,33,0.4)' }}>
            {`··· ${r.count} unchanged line${r.count === 1 ? '' : 's'}`}
          </div>
        ) : (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', opacity: r.tone ? 1 : 1, filter: r.tone && reveal < 1 ? `brightness(${0.6 + 0.4 * reveal})` : undefined }}>
            <Side side={r.l} tone={r.tone} cols={cols} lines={rowLines(r, cols)} />
            <div style={{ borderLeft: `1px solid ${C.border}` }}>
              <Side side={r.r} tone={r.tone} cols={cols} lines={rowLines(r, cols)} />
            </div>
          </div>
        ),
      )}
    </div>
  );
}

function Details() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '16px 8px 0' }}>
      <Field label="Models">
        <div style={{ display: 'flex', gap: 4 }}>{V3.models.map((m) => <Badge key={m}>{m}</Badge>)}</div>
      </Field>
      <Field label="Releases">
        <div style={{ display: 'flex', gap: 4 }}>{V3.releases.map((m) => <Badge key={m}>{m}</Badge>)}</div>
      </Field>
      <Field label="System prompt">
        <Diff rows={PROMPT_ROWS} cols={DIFF_COLS} oldLabel="v2" newLabel="v3" />
      </Field>
      <Field label="Tools">
        <div style={{ borderRadius: 6, border: `1px solid ${C.border}`, background: C.e05, overflow: 'hidden' }}>
          <div style={{ height: 28, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px' }}>
            <ChevronRight size={14} color={C.muted} style={{ transform: 'rotate(90deg)' }} />
            <span style={{ fontFamily: MONO, fontSize: 12 }}>{NEW_TOOL}</span>
            <SquarePlus size={14} color={C.success} />
            <span style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 12, color: C.success }}>+{NEW_TOOL_TEXT.length}</span>
          </div>
          <div style={{ padding: '0 12px 8px' }}>
            <Diff rows={TOOL_ROWS} cols={TOOL_COLS} oldLabel="v2" newLabel="v3" />
          </div>
          <div style={{ height: 28, borderTop: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 12, color: C.muted }}>
            {TOOLS.length} unchanged tools
          </div>
        </div>
      </Field>
    </div>
  );
}

/** VersionCard: rail with the version pill, change summary + time, details when open, then its PR. */
function VersionRow({ v, i, y, h, open, appear, hover, pressed, prHover = 0 }: { v: Version; i: number; y: number; h: number; open: number; appear: number; hover: number; pressed: number; prHover?: number }) {
  const latest = i === 0;
  const last = i === VERSIONS.length - 1;
  return (
    <div style={{ position: 'absolute', left: L.x0, top: y, width: L.x1 - L.x0, height: h, opacity: appear, display: 'flex', gap: 12 }}>
      <div style={{ width: L.rail, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ height: 8, width: 1, background: latest ? 'transparent' : C.border }} />
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            width: L.rail,
            height: 20,
            boxSizing: 'border-box',
            borderRadius: 999,
            padding: '0 8px',
            flexShrink: 0,
            fontSize: 12,
            fontWeight: 500,
            background: latest ? C.e3 : C.e1,
            color: latest ? C.fg : C.fg2,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: 3, flexShrink: 0, background: vColor(v.n) }} />
          <span style={{ whiteSpace: 'nowrap' }}>v{v.n}</span>
        </span>
        {!last && <div style={{ width: 1, flex: 1, background: C.border }} />}
      </div>
      <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', paddingBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            borderRadius: 6,
            padding: '6px 8px',
            height: ROW_H,
            boxSizing: 'border-box',
            background: pressed ? C.e2 : hover ? C.e1 : 'transparent',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: 14, fontWeight: 500, lineHeight: '20px', color: C.fg }}>
              {/* versionTitle: a verified source's summary, else the change summary */}
              {v.title}
            </span>
            <span style={{ fontSize: 12, lineHeight: '16px', color: C.muted }}>{v.when}</span>
          </div>
          <ChevronDown size={16} color={C.fg2} style={{ marginTop: 2, transform: `rotate(${-90 + 90 * open}deg)` }} />
        </div>
        {latest && (
          <div style={{ height: D.h * open, overflow: 'hidden', flexShrink: 0 }}>
            <Details />
          </div>
        )}
        {v.pr && (
          <div style={{ position: 'relative', display: 'flex', padding: '14px 0 0 8px', height: SOURCE_H, boxSizing: 'border-box' }}>
            <span
              style={{
                position: 'absolute',
                top: 12 + 10,
                left: -32.5,
                width: 36.5,
                height: 10,
                borderTop: `1px solid ${C.border}`,
                borderLeft: `1px solid ${C.border}`,
                borderTopLeftRadius: 6,
              }}
            />
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
              <GitPullRequest size={12} color={C.successText} />
              <span style={{ color: prHover > 0.5 ? C.fg : C.fg2 }}>#{v.pr.number}</span>
              <span style={{ color: prHover > 0.5 ? C.fg : C.muted, textDecoration: prHover > 0.5 ? 'underline' : undefined }}>{v.pr.title}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/** VersionTracesChart: stacked bars per 3 h bucket, oldest version at the bottom, 0.7 fill opacity. */
function Chart({ t, at }: { t: number; at: number }) {
  const W = L.x1 - L.x0;
  const plot = { x0: 36, x1: W - 24 - 8, y0: 52, y1: L.chartH - 28 };
  const slot = (plot.x1 - plot.x0) / BUCKETS;
  const yOf = (v: number) => plot.y1 - (v / CHART_MAX) * (plot.y1 - plot.y0);
  return (
    <div style={{ position: 'absolute', left: L.x0, top: L.chartY, width: W, height: L.chartH, boxSizing: 'border-box', borderRadius: 6, border: `1px solid ${C.border}`, background: C.s300 }}>
      <div style={{ position: 'absolute', left: 12, top: 12, fontSize: 12, fontWeight: 500, color: C.muted, lineHeight: '16px' }}>Traces per version</div>
      <div
        style={{
          position: 'absolute',
          right: 12,
          top: 10,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 8px 0 6px',
          border: `1px solid ${C.s550}`,
          borderRadius: 6,
          fontSize: 12,
          color: C.fg2,
          background: C.bg,
        }}
      >
        <span style={{ background: C.s550, borderRadius: 4, padding: '1px 6px', color: C.fg, fontWeight: 500 }}>7d</span>
        {RANGE}
      </div>
      <svg width={W - 2} height={L.chartH - 2} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 2, 4, 6, 8].map((v) => (
          <g key={v}>
            <line x1={plot.x0} x2={plot.x1} y1={yOf(v)} y2={yOf(v)} stroke={C.s450} strokeDasharray="3 3" />
            <text x={plot.x0 - 10} y={yOf(v) + 4} fill={C.muted} fontSize={12} textAnchor="end" fontFamily={INTER}>
              {v}
            </text>
          </g>
        ))}
        {DAYS.map((d, i) => (
          <text key={d} x={plot.x0 + (i * 8 + 1) * slot} y={plot.y1 + 18} fill={C.muted} fontSize={12} fontFamily={INTER}>
            {d}
          </text>
        ))}
        {CHART.map((counts, i) => {
          const g = prog(t, at + i * 0.014, 0.45, ease.out);
          const total = counts[0] + counts[1] + counts[2];
          if (!total || g <= 0) return null;
          const x = plot.x0 + i * slot + 1;
          const w = slot - 2;
          let base = 0;
          return (
            <g key={i} clipPath={`url(#bar${i})`}>
              <defs>
                <clipPath id={`bar${i}`}>
                  <rect x={x} y={yOf(total * g)} width={w} height={plot.y1 - yOf(total * g)} rx={4} />
                </clipPath>
              </defs>
              {counts.map((c, k) => {
                if (!c) return null;
                const y1 = yOf(base * g);
                base += c;
                const y0 = yOf(base * g);
                return <rect key={k} x={x} y={y0} width={w} height={y1 - y0} fill={vColor(k + 1)} fillOpacity={0.7} />;
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function AgentVersionsPage({ t, s }: { t: number; s: PageState }) {
  const cs = cards(s.expand);
  const P = L.panel;
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.s300, fontFamily: INTER, color: C.fg, WebkitFontSmoothing: 'antialiased' } as CSSProperties}>
      <ProjectSidebar />
      <div style={{ position: 'absolute', left: P.x0, top: P.y0, width: P.x1 - P.x0, height: P.y1 - P.y0, borderRadius: 8, border: `1px solid ${C.border}`, boxSizing: 'border-box', background: C.bg, overflow: 'hidden' }}>
        {/* Everything inside is laid out in screen coordinates. */}
        <div style={{ position: 'absolute', left: -P.x0 - 1, top: -P.y0 - 1, width: SCREEN.w, height: SCREEN.h }}>
          {/* Header */}
          <div style={{ position: 'absolute', left: P.x0, top: P.y0, width: P.x1 - P.x0, height: L.header, display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 18, boxSizing: 'border-box', fontSize: 16, fontWeight: 500 }}>
            <PanelLeft size={16} color={C.fg2} strokeWidth={1.75} />
            <span style={{ padding: '2px 8px' }}>agent versions</span>
          </div>
          {/* Agents sidebar */}
          <div style={{ position: 'absolute', left: P.x0 + 21, top: 66, fontSize: 13, color: C.muted }}>Agents</div>
          {AGENTS.map((a, i) => {
            const o = t >= s.agentsAt + i * s.listGap ? 1 : 0;
            return (
              <div
                key={a.name}
                style={{
                  position: 'absolute',
                  left: P.x0 + 21,
                  top: 92 + i * 32,
                  width: 256,
                  height: 30,
                  borderRadius: 6,
                  background: i === 0 ? C.s450 : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 12px 0 8px',
                  boxSizing: 'border-box',
                  fontSize: 14,
                  opacity: o,
                }}
              >
                <span>{a.name}</span>
                <span style={{ marginLeft: 'auto', fontSize: 12, color: C.muted }}>{a.versions}</span>
              </div>
            );
          })}
          {/* The agent, scrolled */}
          <div style={{ position: 'absolute', left: P.x0 + L.agentsW, top: P.y0 + L.header + 8, width: P.x1 - P.x0 - L.agentsW, height: P.y1 - P.y0 - L.header - 8, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: -(P.x0 + L.agentsW), top: -(P.y0 + L.header + 8) - s.scroll, width: SCREEN.w, height: 2000 }}>
              <div style={{ position: 'absolute', left: L.x0, top: L.titleY, height: 32, display: 'flex', alignItems: 'center', gap: 12, opacity: t >= s.agentsAt ? 1 : 0 }}>
                <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.4 }}>{AGENT.name}</span>
                <span style={{ width: 28, height: 28, display: 'grid', placeItems: 'center', marginLeft: -6 }}>
                  <Pencil size={14} color={C.muted} />
                </span>
                <span style={{ height: 24, display: 'flex', alignItems: 'center', gap: 6, borderRadius: 999, border: `1px solid ${C.border}`, padding: '0 8px', fontSize: 12, color: C.muted, boxSizing: 'border-box' }}>
                  Setup <Check size={12} color={C.success} />
                </span>
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: L.x0,
                  top: L.defY,
                  width: L.x1 - L.x0,
                  height: 40,
                  boxSizing: 'border-box',
                  borderRadius: 6,
                  border: `1px solid ${C.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 12px',
                  opacity: t >= s.agentsAt ? 1 : 0,
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 500 }}>Agent definition</span>
                <Info size={12} color={C.muted} />
                <ChevronDown size={16} color={C.fg2} style={{ marginLeft: 'auto', transform: 'rotate(-90deg)' }} />
              </div>
              {/* Loading: the chart and the version list are skeletons until their data lands */}
              <Skeleton x={L.x0} y={L.chartY} w={L.x1 - L.x0} h={L.chartH} o={1 - prog(t, s.chartAt - 0.2, 0.25)} />
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} x={L.x0} y={L.versionsY + i * 56} w={L.x1 - L.x0} h={48} o={t >= s.versionsAt + i * s.listGap ? 0 : 1} />
              ))}
              {t >= s.chartAt - 0.2 && (
                <div style={{ opacity: prog(t, s.chartAt - 0.2, 0.25) }}>
                  <Chart t={t} at={s.chartAt} />
                </div>
              )}
              {VERSIONS.map((v, i) => (
                <VersionRow
                  key={v.n}
                  v={v}
                  i={i}
                  y={cs[i].y}
                  h={cs[i].h}
                  open={i === 0 ? s.expand : 0}
                  appear={t >= s.versionsAt + i * s.listGap ? 1 : 0}
                  hover={i === 0 ? s.hoverV3 : 0}
                  pressed={i === 0 ? s.pressV3 : 0}
                  prHover={i === 0 ? s.prHover : 0}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A content scroll that eases between holds. */
export const scrollTo = (t: number, at: number, from: number, to: number, dur = 0.9) => lerp(from, to, prog(t, at, dur, ease.camera));

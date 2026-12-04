import type { CSSProperties, ReactNode } from 'react';
import { Activity, ArrowRight, Bell, Code2, CreditCard, DollarSign, FileBarChart, Info, Key, ScrollText, Settings2, ShieldCheck, Sparkles, Unplug, Users, type LucideIcon } from 'lucide-react';
import {
  COMPRESSED_GB,
  CYCLE,
  DAYS,
  DAYS_IN_CYCLE,
  dayLabel,
  formatGB,
  formatUsd,
  PLAN,
  PROJECT,
  SIGNALS_USD,
  USED_GB,
} from '../data';
import { T } from '../timeline';
import { Shell } from './Shell';
import { C, COMPRESSED_OPACITY, DATA_COLOR, L, SIGNALS_COLOR } from './theme';

/**
 * Workspace settings → Usage (lmnr/frontend components/workspace/usage), on the Scale plan:
 * the plan overview (estimated bill), then the Data ingestion and Signals usage cards side by side.
 */

const PROJECT_MENU: [LucideIcon, string][] = [
  [Settings2, 'General'],
  [Key, 'Project API Keys'],
  [DollarSign, 'Model costs'],
  [Code2, 'Render templates'],
  [ShieldCheck, 'Security'],
  [Bell, 'Alerts'],
];
const WORKSPACE_MENU: [LucideIcon, string][] = [
  [Settings2, 'General'],
  [Activity, 'Usage'],
  [Users, 'Team'],
  [Unplug, 'Integrations'],
  [Sparkles, 'LLM profiles'],
  [FileBarChart, 'Signal reports'],
  [CreditCard, 'Billing'],
  [ScrollText, 'Audit log'],
];

const muted: CSSProperties = { color: C.muted };

function Menu({ label, items, active, top }: { label: string; items: [LucideIcon, string][]; active?: string; top: number }) {
  return (
    <div style={{ position: 'absolute', left: 16, top, width: L.sidebarW - 32 }}>
      <div style={{ padding: '0 8px 8px', fontSize: 13, fontWeight: 500, color: C.muted }}>{label}</div>
      {items.map(([Icon, name]) => (
        <div
          key={name}
          style={{
            height: 28,
            marginBottom: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0 8px',
            borderRadius: 6,
            fontSize: 14,
            color: C.fg,
            background: name === active ? C.e2 : undefined,
          }}
        >
          <Icon size={16} strokeWidth={2} />
          {name}
        </div>
      ))}
    </div>
  );
}

const Card = ({ box, children, style }: { box: { x0: number; y0: number; x1: number; y1: number }; children: ReactNode; style?: CSSProperties }) => (
  <div
    style={{
      position: 'absolute',
      left: box.x0,
      top: box.y0,
      width: box.x1 - box.x0,
      height: box.y1 - box.y0,
      boxSizing: 'border-box',
      borderRadius: 8,
      background: C.s300,
      display: 'flex',
      flexDirection: 'column',
      ...style,
    }}
  >
    {children}
  </div>
);

function BillLine({ label, detail, amount, color, mutedAmount }: { label: string; detail: string; amount: string; color?: string; mutedAmount?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '10px 0', borderTop: `1px solid ${C.s450}` }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <span style={{ marginTop: 6, width: 8, height: 8, borderRadius: 4, background: color ?? C.s500, flexShrink: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 14 }}>{label}</span>
          <span style={{ fontSize: 12, ...muted }}>{detail}</span>
        </div>
      </div>
      <span style={{ fontSize: 14, fontVariantNumeric: 'tabular-nums', color: mutedAmount ? C.muted : C.fg }}>{amount}</span>
    </div>
  );
}

function PlanOverview() {
  return (
    <Card box={L.plan} style={{ padding: 20, gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 14, ...muted }}>Estimated bill · {PLAN.name} plan</span>
          <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: -0.6, lineHeight: '36px', fontVariantNumeric: 'tabular-nums' }}>{formatUsd(PLAN.base)}</span>
          <span style={{ fontSize: 12, ...muted }}>
            {CYCLE.start} – {CYCLE.end} · resets in {CYCLE.daysLeft} days
          </span>
        </div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 14, color: C.primary }}>
          Manage billing <ArrowRight size={14} />
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <BillLine label={`${PLAN.name} plan`} detail="Monthly base price" amount={formatUsd(PLAN.base)} />
        <BillLine
          label="Data ingestion"
          detail={`${formatGB(USED_GB)} of ${PLAN.includedGB} GB included · then $${PLAN.perGB} / GB`}
          amount={formatUsd(0)}
          color={DATA_COLOR}
          mutedAmount
        />
        <BillLine
          label="Signals usage"
          detail={`${formatUsd(SIGNALS_USD)} of $${PLAN.includedSignals} included · then billed per token`}
          amount={formatUsd(0)}
          color={SIGNALS_COLOR}
          mutedAmount
        />
      </div>
      <span style={{ fontSize: 12, ...muted }}>Based on usage so far this cycle, so it can still grow before the cycle resets.</span>
    </Card>
  );
}

/**
 * The recharts BarChart from meter/usage-chart.tsx: 160 px tall, horizontal grid, auto-width Y axis with 4 ticks,
 * date ticks, one bar per day of the cycle (barCategoryGap 20%), a stack of "value" and a 0.3-opacity "compressed"
 * on top, rounded 3 px as one stack. Bars arrive one by one from `barsIn` (hard cuts).
 */
function UsageChart({ t, values, compressed, color, ticks, fmtTick, w }: { t: number; values: number[]; compressed?: number[]; color: string; ticks: number[]; fmtTick: (v: number) => string; w: number }) {
  const H = 160;
  const top = 16;
  const axisW = 44;
  const plotX0 = axisW + 4;
  const plotX1 = w - 8;
  const plotY1 = H - 26;
  const max = ticks[ticks.length - 1];
  const y = (v: number) => plotY1 - (v / max) * (plotY1 - top);
  const band = (plotX1 - plotX0) / DAYS_IN_CYCLE;
  const bw = band * 0.8;
  const shown = Math.max(0, Math.min(values.length, Math.floor((t - T.barsIn) / 0.03) + 1));
  return (
    <svg width={w} height={H} style={{ display: 'block', overflow: 'visible' }}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={plotX0} x2={plotX1} y1={y(v)} y2={y(v)} stroke={C.s450} strokeWidth={1} />
          <text x={axisW} y={y(v) + 4} textAnchor="end" fontSize={12} fill={C.muted}>
            {fmtTick(v)}
          </text>
        </g>
      ))}
      {[0, 6, 12, 18, 24].map((i) => (
        <text key={i} x={plotX0 + band * (i + 0.5)} y={H - 6} textAnchor="middle" fontSize={12} fill={C.muted}>
          {dayLabel(i)}
        </text>
      ))}
      {values.slice(0, shown).map((v, i) => {
        const c = compressed?.[i] ?? 0;
        const x = plotX0 + band * i + (band - bw) / 2;
        const yTop = y(v + c);
        const ySplit = y(v);
        const id = `clip-${color.slice(1)}-${i}`;
        return (
          <g key={i}>
            <clipPath id={id}>
              <rect x={x} y={yTop} width={bw} height={plotY1 - yTop} rx={3} />
            </clipPath>
            <g clipPath={`url(#${id})`}>
              <rect x={x} y={ySplit} width={bw} height={plotY1 - ySplit} fill={color} />
              {c > 0 && <rect x={x} y={yTop} width={bw} height={ySplit - yTop} fill={color} fillOpacity={COMPRESSED_OPACITY} />}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

const Legend = ({ opacity, label }: { opacity?: number; label: string }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
    <span style={{ width: 8, height: 8, borderRadius: 2, background: DATA_COLOR, opacity }} />
    {label}
  </span>
);

function Stats({ rows }: { rows: [string, string, boolean?][] }) {
  return (
    <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
      {rows.map(([label, value, hint]) => (
        <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, ...muted }}>
            {label}
            {hint && <Info size={14} />}
          </span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>{value}</span>
        </div>
      ))}
    </div>
  );
}

function MeterHead({ title, used, included }: { title: string; used: string; included: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <span style={{ fontSize: 14, fontWeight: 500 }}>{title}</span>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
        <span style={{ fontSize: 20, fontWeight: 600, lineHeight: '28px', fontVariantNumeric: 'tabular-nums' }}>{used}</span>
        <span style={{ fontSize: 12, ...muted }}>first {included} included</span>
      </div>
    </div>
  );
}

const SIGNAL_RUNS = 15_600;

export function UsagePage({ t }: { t: number }) {
  const cardW = L.dataCard.x1 - L.dataCard.x0 - 32;
  const percent = Math.round((COMPRESSED_GB / (USED_GB + COMPRESSED_GB)) * 100);
  return (
    <Shell crumbs={[PROJECT, 'settings']}>
      <Menu label="Project settings" items={PROJECT_MENU} top={L.top} />
      <Menu label="Workspace settings" items={WORKSPACE_MENU} active="Usage" top={L.top + 8 + 6 * 30 + 33} />

      <div style={{ position: 'absolute', left: L.col.x0, top: L.top, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.6, lineHeight: '32px' }}>Usage</span>
        <span style={{ fontSize: 14, ...muted }}>Monitor your workspace usage</span>
      </div>

      <PlanOverview />

      <Card box={L.dataCard} style={{ padding: 16, gap: 12 }}>
        <MeterHead title="Data ingestion" used={formatGB(USED_GB)} included={`${PLAN.includedGB} GB`} />
        <UsageChart
          t={t}
          w={cardW}
          values={DAYS.map((d) => d.used)}
          compressed={DAYS.map((d) => d.compressed)}
          color={DATA_COLOR}
          ticks={[0, 20, 40, 60]}
          fmtTick={(v) => (v === 0 ? '0' : `${v} GB`)}
        />
        <div style={{ display: 'flex', gap: 16, fontSize: 12, ...muted }}>
          <Legend label="Counted as usage" />
          <Legend opacity={COMPRESSED_OPACITY} label="Compressed" />
        </div>
        <Stats
          rows={[
            ['Average per day', formatGB(USED_GB / DAYS.length)],
            ['Compressed', `${formatGB(COMPRESSED_GB)} (${percent}%)`, true],
          ]}
        />
      </Card>

      <Card box={L.signalsCard} style={{ padding: 16, gap: 12 }}>
        <MeterHead title="Signals usage" used={formatUsd(SIGNALS_USD)} included={`$${PLAN.includedSignals}`} />
        <UsageChart
          t={t}
          w={cardW}
          values={DAYS.map((d) => d.signals)}
          color={SIGNALS_COLOR}
          ticks={[0, 0.8, 1.6, 2.4]}
          fmtTick={(v) => (v === 0 ? '$0' : `$${v}`)}
        />
        <Stats
          rows={[
            ['Average per run', `$${(SIGNALS_USD / SIGNAL_RUNS).toPrecision(3)}`],
            ['Runs this cycle', '15.6K'],
          ]}
        />
      </Card>
    </Shell>
  );
}

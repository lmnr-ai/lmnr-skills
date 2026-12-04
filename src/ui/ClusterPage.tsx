import {
  Archive,
  Box,
  Calendar,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Info,
  TriangleAlert,
  Wrench,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { CLUSTERS, DAILY, REPORT, SELECTED } from '../data';
import { ease, press, prog, win } from '../lib/anim';
import { T } from '../timeline';
import { Btn, LinkChip, Shell, Tabs } from './Shell';
import { C, L, MONO_UI, PANEL_W, SCREEN } from './theme';

const mix = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/** Content-card layout for a given agent-panel push (0 closed → 1 open). */
export function layout(push: number) {
  const w = SCREEN.w - PANEL_W * push;
  const listW = Math.max(260, Math.round(0.2857 * w));
  return { w, listW, x0: listW + 12, x1: w - 12 };
}

const Sev = ({ s }: { s: string }) =>
  s === 'Critical' ? (
    <CircleAlert size={12} color="#ff6467" />
  ) : s === 'Warning' ? (
    <TriangleAlert size={12} color="rgba(255,137,4,.8)" />
  ) : (
    <Info size={12} color="rgba(133,133,133,.6)" />
  );

function ClusterList({ t, w }: { t: number; w: number }) {
  const sel = prog(t, T.clickCluster, 0.15, ease.out);
  const hoverRow = t > T.clickCluster - 0.35 && t < T.clickCluster ? 0 : -1;
  return (
    <div style={{ position: 'absolute', left: 0, top: 48, width: w }}>
      <div style={{ padding: '11px 16px 0' }}>
        <Tabs items={['Events', 'Overview']} />
      </div>
      <div style={{ padding: '16px 16px 0', fontSize: 16, fontWeight: 500, lineHeight: '24px' }}>Clusters</div>
      <div style={{ height: 48, display: 'flex', alignItems: 'center', gap: 6, padding: '0 16px' }}>
        {[
          ['Active', 6],
          ['Resolved', 14],
          ['Archived', 3],
        ].map(([label, n], i) => (
          <div
            key={label}
            style={{
              height: 24,
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '0 10px',
              borderRadius: 999,
              fontSize: 12,
              border: `1px solid ${i === 0 ? 'rgba(255,255,255,0.2)' : C.s450}`,
              background: i === 0 ? C.e2 : 'transparent',
              color: i === 0 ? C.fg : C.fg2,
            }}
          >
            {label}
            <span style={{ color: C.muted }}>{n}</span>
          </div>
        ))}
      </div>
      <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {CLUSTERS.map((c, i) => {
          const isSel = i === SELECTED && sel > 0;
          const unread = c.unread && !(i === SELECTED && sel > 0.5);
          return (
            <div
              key={c.name}
              style={{
                height: L.rowH,
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 2,
                padding: '6px 12px',
                borderRadius: 6,
                fontSize: 14,
                opacity: t >= T.clustersIn + i * T.clusterGap ? 1 : 0, // hard cut in, one at a time
                background: isSel ? `rgba(255,255,255,${0.1 * sel})` : i === hoverRow ? C.e1 : 'transparent',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Box
                  size={14}
                  strokeWidth={1.5}
                  color={mix(c.color, unread ? (isSel ? 100 : 70) : isSel ? 70 : 40)}
                  fill={mix(c.color, unread ? (isSel ? 50 : 10) : isSel ? 30 : 5)}
                  style={{ flex: 'none' }}
                />
                <span
                  style={{
                    flex: 1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    fontWeight: unread ? 600 : 400,
                    color: unread || isSel ? C.fg : C.fg2,
                    lineHeight: '20px',
                  }}
                >
                  {c.name}
                </span>
                {unread && <span style={{ width: 6, height: 6, borderRadius: 3, background: C.primary, flex: 'none' }} />}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', paddingLeft: 24, fontSize: 12, color: C.muted, lineHeight: '16px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
                  <Sev s={c.severity} /> {c.severity} <span>·</span> {c.events.toLocaleString()} events
                </span>
                <span>{c.ago}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const FIX_W = 168; // "Fix and create evals", preset; no dropdown is ever opened

function FixButtons({ t, right }: { t: number; right: number }) {
  // The repo is already connected and the split button is preset to "Fix and create evals".
  const R = right;
  const top = 72 - 14;
  const hover = t > T.clickFixEvals - 0.3 && t < T.clickFixEvals + 0.2 ? 1 : 0;
  return (
    <>
      <Btn
        pressed={press(t, T.clickFixEvals)}
        hover={hover}
        style={{ position: 'absolute', left: R - 202 - FIX_W, top, width: FIX_W, borderRadius: '6px 0 0 6px', whiteSpace: 'nowrap' }}
      >
        <Wrench size={14} /> Fix and create evals
      </Btn>
      <Btn style={{ position: 'absolute', left: R - 202, top, width: 26, padding: 0, borderRadius: '0 6px 6px 0', borderLeft: `1px solid ${C.s550}` }}>
        <ChevronDown size={14} />
      </Btn>
      <Btn style={{ position: 'absolute', left: R - 168, top, width: 80 }}>
        <Archive size={14} /> Archive
      </Btn>
      <Btn variant="default" style={{ position: 'absolute', left: R - 80, top, width: 80 }}>
        <CheckCircle2 size={14} /> Resolve
      </Btn>
    </>
  );
}

// ── Report ──────────────────────────────────────────────────────────────

/** Split text into word tokens; `code` spans become inline-code tokens. */
function tokens(text: string) {
  return text.split(' ').map((w) => {
    const m = w.match(/^`([^`]+)`(.*)$/);
    return m ? { code: m[1], tail: m[2] } : { word: w };
  });
}

const Code = ({ children }: { children: ReactNode }) => (
  <span style={{ background: C.s450, borderRadius: 4, padding: '2px 6px', fontFamily: MONO_UI, fontSize: 13 }}>{children}</span>
);

/** Total words in the report body, for the streaming clock. */
const WORDS = REPORT.reduce((n, b) => {
  if ('h' in b) return n + b.h.split(' ').length;
  if ('p' in b) return n + b.p.split(' ').length;
  if ('li' in b) return n + b.li.reduce((a, s) => a + 1 + s.split(' ').length, 0);
  return n + b.traces.length;
}, 0);

function ReportBody({ t }: { t: number }) {
  const start = T.zoomReport + 0.4;
  const rate = WORDS / (T.pullBack - 0.3 - start);
  const shown = (t - start) * rate; // fractional words revealed
  let idx = 0;
  const w = (node: ReactNode, key: string | number) => {
    const i = idx++;
    const o = Math.max(0, Math.min(1, (shown - i) / 3));
    return (
      <span key={key} style={{ opacity: o, filter: o < 1 ? `blur(${(1 - o) * 3}px)` : undefined }}>
        {node}{' '}
      </span>
    );
  };
  const words = (text: string) =>
    tokens(text).map((tk, k) =>
      w(
        'code' in tk ? (
          <>
            <Code>{tk.code}</Code>
            {tk.tail}
          </>
        ) : (
          tk.word
        ),
        k,
      ),
    );
  return (
    <div style={{ fontSize: 14, lineHeight: '20px', color: C.fg }}>
      {REPORT.map((b, i) => {
        if ('h' in b)
          return (
            <div key={i} style={{ fontSize: 16, lineHeight: '24px', fontWeight: 600, margin: `${i === 0 ? 0 : 20}px 0 8px` }}>
              {words(b.h)}
            </div>
          );
        if ('p' in b)
          return (
            <p key={i} style={{ margin: 0, lineHeight: '24px' }}>
              {words(b.p)}
            </p>
          );
        if ('li' in b)
          return (
            <ul key={i} style={{ margin: 0, paddingLeft: 0, listStyle: 'none' }}>
              {b.li.map((s, k) => (
                <li key={k} style={{ padding: '4px 0', display: 'flex' }}>
                  {/* Bullet streams in as its own token, with the item's words. */}
                  {w(<span style={{ display: 'inline-block', width: 16, paddingLeft: 4 }}>•</span>, `b${k}`)}
                  <span>{words(s)}</span>
                </li>
              ))}
            </ul>
          );
        return (
          <div key={i} style={{ display: 'flex', gap: 8 }}>
            {b.traces.map((id, k) => w(<LinkChip label={id} />, k))}
          </div>
        );
      })}
    </div>
  );
}

function FrequencyChart({ t, color }: { t: number; color: string }) {
  const grow = prog(t, T.chartGrow, 1.1, ease.out);
  const max = 80;
  const H = 160;
  return (
    <div>
      <Btn variant="outline" style={{ color: C.fg }}>
        <Calendar size={14} /> Past 30 days
      </Btn>
      <div style={{ position: 'relative', height: H, marginTop: 16, marginLeft: 28 }}>
        {[0, 20, 40, 60, 80].map((v) => (
          <div key={v} style={{ position: 'absolute', left: 0, right: 0, top: H - (v / max) * H, borderTop: `1px solid rgba(44,44,44,.5)` }}>
            <span style={{ position: 'absolute', right: '100%', marginRight: 8, top: -8, fontSize: 12, color: C.muted }}>{v}</span>
          </div>
        ))}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', gap: '0 2.5%' }}>
          {DAILY.map((d, i) => {
            const local = Math.min(1, Math.max(0, grow * 1.6 - i / 30));
            return (
              <div
                key={i}
                style={{ flex: 1, height: (d / max) * H * ease.out(local), background: color, opacity: 0.7, borderRadius: '3px 3px 0 0' }}
              />
            );
          })}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginLeft: 28, marginTop: 8, fontSize: 12, color: C.muted }}>
        {['Nov 1', 'Nov 8', 'Nov 15', 'Nov 22', 'Nov 29'].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </div>
  );
}

function ReportPage({ t, width }: { t: number; width: number }) {
  const o = prog(t, T.reportIn, 0.3, ease.out);
  const c = CLUSTERS[SELECTED];
  const colW = Math.min(796, width);
  const scroll = 230 * prog(t, T.zoomReport + 1.6, T.pullBack - T.zoomReport - 1.4, ease.inOut);
  return (
    <div
      style={{
        position: 'absolute',
        top: -scroll,
        left: (width - colW) / 2,
        width: colW,
        boxSizing: 'border-box',
        padding: '24px 24px 104px',
        display: 'flex',
        flexDirection: 'column',
        gap: 32,
        opacity: o,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600 }}>{c.name}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 10px', fontSize: 14, lineHeight: '20px', color: C.muted }}>
          <span>{c.events.toLocaleString()} events in the last 30 days</span>
          <span>·</span>
          <span>First seen Nov 2</span>
          <span>·</span>
          <span>Last seen today</span>
        </div>
      </div>
      <FrequencyChart t={t} color={c.color} />
      <ReportBody t={t} />
    </div>
  );
}

export function ClusterPage({ t, push }: { t: number; push: number }) {
  const { w, listW, x0, x1 } = layout(push);
  const selected = t >= T.clickCluster;
  return (
    <Shell crumbs={['signals', 'Issues']} width={w}>
      <ClusterList t={t} w={listW} />
      <div
        style={{
          position: 'absolute',
          left: x0,
          top: L.detail.y0,
          width: x1 - x0,
          height: L.detail.y1 - L.detail.y0,
          boxSizing: 'border-box',
          borderRadius: 8,
          background: C.s300,
          border: `1px solid ${C.s500}`,
          overflow: 'hidden',
        }}
      >
        {selected ? (
          <>
            <div style={{ position: 'absolute', left: 16, top: 10 }}>
              <Tabs items={['Report', 'Events']} />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 48, bottom: 0, overflow: 'hidden' }}>
              <ReportPage t={t} width={x1 - x0} />
            </div>
          </>
        ) : (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Box size={32} color={C.muted} strokeWidth={1.5} />
              <div style={{ fontSize: 14, fontWeight: 500 }}>Select a cluster</div>
              <div style={{ fontSize: 12, color: C.muted, maxWidth: 320 }}>Pick a cluster on the left to see its report and events.</div>
            </div>
          </div>
        )}
      </div>
      {selected && (
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: prog(t, T.reportIn, 0.25) }}>
          <FixButtons t={t} right={x1 - 16} />
        </div>
      )}
    </Shell>
  );
}

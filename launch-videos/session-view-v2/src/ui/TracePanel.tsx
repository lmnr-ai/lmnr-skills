import { ArrowRight, ArrowUpRight, ChevronDown, ChevronsRight, Layers, Maximize, Share2, Tag, User } from 'lucide-react';
import { FOCUS, SESSION_ID, TURNS, USER_ID, type Span } from '../data';
import { INTER } from '../fonts';
import { T } from '../timeline';
import { SpanIcon } from '../world/TraceTile';
import { C } from './theme';
import { Stats } from './Turn';

/**
 * The opened turn's trace (chat-session-view/trace-panel.tsx → TraceViewSidePanel, inline): trace header with
 * session and user pills, then the transcript: Input block, LLM and tool rows with their previews.
 */
export const ROW_Y0 = 132; // transcript list top, panel coordinates

const iconBtn = (icon: React.ReactNode) => <span style={{ width: 28, height: 28, display: 'grid', placeItems: 'center', color: C.fg2 }}>{icon}</span>;

const LinkPill = ({ icon, label }: { icon: React.ReactNode; label: string }) => (
  <span style={{ height: 28, display: 'flex', alignItems: 'center', gap: 4, padding: '0 10px', borderRadius: 6, background: C.e1, fontSize: 12, fontWeight: 500, color: C.fg }}>
    {icon}
    <span style={{ marginLeft: 2 }}>{label}</span>
    <ArrowUpRight size={12} style={{ marginLeft: 2 }} />
  </span>
);

function SpanRow({ s, o }: { s: Span; o: number }) {
  const inline = s.kind === 'TOOL';
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        padding: '6px 8px 6px 6px',
        borderLeft: '2px solid transparent',
        opacity: o,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <SpanIcon s={s} />
        <span style={{ fontWeight: 500, fontSize: 13, whiteSpace: 'nowrap', flex: 'none' }}>{s.name}</span>
        {inline && (
          <span style={{ fontSize: 13, color: s.error ? C.destructiveText : C.fg2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{s.preview}</span>
        )}
        <span style={{ marginLeft: 'auto', flex: 'none', fontSize: 12, color: C.muted, display: 'flex', gap: 8 }}>
          <span>{s.dur}</span>
          {s.tokens && <span>{s.tokens}</span>}
        </span>
      </div>
      {!inline && <div style={{ paddingLeft: 28, fontSize: 13, lineHeight: '17px', color: C.fg2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.preview}</div>}
    </div>
  );
}

export function TracePanel({ t, x, w }: { t: number; x: number; w: number }) {
  const turn = TURNS[FOCUS];
  // the transcript arrives one row at a time (hard cuts) once the panel has slid in
  const shown = (i: number) => (t >= T.clickTrace + 0.4 + i * T.rowGap ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: 0, width: w, height: '100%', background: C.bg, borderLeft: `1px solid ${C.s450}`, fontFamily: INTER, color: C.fg, overflow: 'hidden' }}>
      <div style={{ padding: '6px 8px 8px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 28 }}>
          {iconBtn(<ChevronsRight size={18} />)}
          {iconBtn(<Maximize size={14} />)}
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0 8px', fontSize: 16, fontWeight: 500 }}>
            Trace <ChevronDown size={16} />
          </span>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
            {iconBtn(<Tag size={14} />)}
            {iconBtn(<Share2 size={14} />)}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <LinkPill icon={<Layers size={14} />} label={SESSION_ID} />
          <LinkPill icon={<User size={14} />} label={USER_ID} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 28 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, height: 24, padding: '0 8px', borderRadius: 6, background: C.e1, fontSize: 12, fontWeight: 500 }}>
            Transcript <ChevronDown size={14} />
          </span>
          <Stats {...turn.stats} style={{ height: 24, padding: '0 8px', borderRadius: 6, background: C.e1 }} />
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${C.s450}` }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 8px 8px 4px', background: 'rgba(96,165,250,0.05)', opacity: shown(0) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 20, height: 20, borderRadius: 4, background: C.blueIcon, display: 'grid', placeItems: 'center' }}>
              <ArrowRight size={14} color="#fff" />
            </span>
            <span style={{ fontWeight: 500, fontSize: 14 }}>Input</span>
            <span style={{ marginLeft: 'auto', fontSize: 12, color: C.muted }}>{turn.time}:12</span>
          </div>
          <div style={{ paddingLeft: 28, fontSize: 13, lineHeight: '17px', color: C.fg2 }}>{turn.user}</div>
        </div>
        {turn.spans.map((s, i) => (
          <SpanRow key={i} s={s} o={shown(i + 1)} />
        ))}
      </div>
    </div>
  );
}

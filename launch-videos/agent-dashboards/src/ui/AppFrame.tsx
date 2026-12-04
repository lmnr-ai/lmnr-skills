import { Bell, Book, CalendarDays, ChevronsUpDown, Database, FlaskConical, GitBranch, GitFork, LayoutDashboard, Pen, PlayCircle, Radio, Rows4, Settings, SquareTerminal, type LucideIcon } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { staticFile } from 'remotion';
import { PROJECT } from '../data';
import { INTER } from '../fonts';
import { C, L, SCREEN } from './theme';

/** The Laminar mark, tinted like MaskedIcon (components/agent/laminar-mark-icon.tsx): 12px art in a 16px box. */
export const MarkIcon = ({ size = 16, color = 'currentColor' }: { size?: number; color?: string }) => (
  <span style={{ width: size, height: size, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
    <span style={masked('laminar-mark.svg', size * 0.75, size * 0.75, color)} />
  </span>
);

const masked = (file: string, w: number, h: number, color: string): CSSProperties => ({
  display: 'block',
  width: w,
  height: h,
  background: color,
  WebkitMaskImage: `url(${staticFile(file)})`,
  maskImage: `url(${staticFile(file)})`,
  WebkitMaskSize: '100% 100%',
  maskSize: '100% 100%',
});

type Item = { name: string; icon: LucideIcon | 'mark'; badge?: string };
// components/project/utils.ts getSidebarMenus
const MENUS: { label?: string; items: Item[] }[] = [
  { items: [{ name: 'Agent', icon: 'mark' }, { name: 'Dashboards', icon: LayoutDashboard }] },
  {
    label: 'Investigate',
    items: [
      { name: 'Traces', icon: Rows4 },
      { name: 'Signals', icon: Radio },
      { name: 'SQL editor', icon: SquareTerminal },
      { name: 'Agent versions', icon: GitBranch, badge: 'beta' },
    ],
  },
  {
    label: 'Improve',
    items: [
      { name: 'Evaluations', icon: FlaskConical },
      { name: 'Datasets', icon: Database },
      { name: 'Labeling', icon: Pen },
      { name: 'Playgrounds', icon: PlayCircle },
      { name: 'Debugger', icon: GitFork },
    ],
  },
  { label: 'Settings', items: [{ name: 'Settings', icon: Settings }] },
];

function Sidebar({ active }: { active: string }) {
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: L.sidebar, height: SCREEN.h, background: C.sidebar, padding: '8px 8px', boxSizing: 'border-box' }}>
      <div style={{ height: 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', fontSize: 14, fontWeight: 500, color: C.fg }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {PROJECT} <ChevronsUpDown size={14} color={C.muted} />
        </span>
        <Bell size={16} color={C.fg2} />
      </div>
      <div style={{ marginTop: 12 }}>
        {MENUS.map((g, gi) => (
          <div key={gi} style={{ paddingTop: gi > 0 ? 16 : 0 }}>
            {g.label && <div style={{ height: 28, display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: 12, fontWeight: 500, color: C.muted }}>{g.label}</div>}
            {g.items.map((it) => {
              const on = it.name === active;
              const Icon = it.icon;
              return (
                <div
                  key={it.name}
                  style={{ height: 30, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px', borderRadius: 6, fontSize: 14, color: on ? C.fg : C.fg2, background: on ? C.e2 : 'transparent' }}
                >
                  {Icon === 'mark' ? <MarkIcon /> : <Icon size={16} />}
                  <span style={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    {it.name}
                    {it.badge && <span style={{ fontSize: 9, fontWeight: 500, lineHeight: '12px', color: C.primary }}>{it.badge}</span>}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/** components/project/bottom-bar: wordmark, Docs, Book a demo … the Agent toggle (pressed while the panel is open). */
function BottomBar({ agentOpen }: { agentOpen: boolean }) {
  const link: CSSProperties = { display: 'flex', alignItems: 'center', gap: 6, height: 24, padding: '0 8px', fontSize: 12, fontWeight: 500, color: C.muted };
  return (
    <div style={{ position: 'absolute', left: L.sidebar, right: 0, top: L.card.y1, height: SCREEN.h - L.card.y1, display: 'flex', alignItems: 'center', gap: 4, paddingRight: 12 }}>
      <span style={{ paddingLeft: 8, marginRight: 12 }}>
        <span style={{ ...masked('laminar-wordmark.svg', 76, 13.3, 'rgba(181,181,181,0.4)'), transform: 'translate(-4px,-1.5px)' }} />
      </span>
      <span style={link}>
        <Book size={14} /> Docs
      </span>
      <span style={link}>
        <CalendarDays size={14} /> Book a demo
      </span>
      <div style={{ flex: 1 }} />
      <span style={{ ...link, gap: 8, color: C.fg, borderRadius: 6, background: agentOpen ? C.e2 : 'transparent' }}>
        <MarkIcon /> Agent
      </span>
    </div>
  );
}

/**
 * The project layout: sidebar, then the inset card (border-l/y, rounded on the left) holding the page and, as
 * a flex sibling on its right, the agent column; the bottom bar runs under the card.
 */
export function AppFrame({ active, page, agent }: { active: string; page: ReactNode; agent?: ReactNode }) {
  const { card } = L;
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.sidebar, fontFamily: INTER, color: C.fg, WebkitFontSmoothing: 'antialiased', overflow: 'hidden' }}>
      <Sidebar active={active} />
      <div
        style={{
          position: 'absolute',
          left: card.x0,
          top: card.y0,
          width: card.x1 - card.x0,
          height: card.y1 - card.y0,
          boxSizing: 'border-box',
          background: C.bg,
          borderLeft: `1px solid ${C.s450}`,
          borderTop: `1px solid ${C.s450}`,
          borderBottom: `1px solid ${C.s450}`,
          borderRadius: '8px 0 0 8px',
          overflow: 'hidden',
        }}
      >
        {/* children are laid out in screen coordinates */}
        <div style={{ position: 'absolute', left: -card.x0 - 1, top: -card.y0 - 1, width: SCREEN.w, height: SCREEN.h }}>
          {page}
          {agent}
        </div>
      </div>
      <BottomBar agentOpen={!!agent} />
    </div>
  );
}

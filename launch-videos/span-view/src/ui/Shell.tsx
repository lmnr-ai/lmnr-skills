import {
  BookOpen,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Database,
  FlaskConical,
  GitBranch,
  GitFork,
  LayoutDashboard,
  PanelLeft,
  Pen,
  PlayCircle,
  Radio,
  Rows4,
  Settings,
  SquareTerminal,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { PROJECT } from '../data';
import { INTER } from '../fonts';
import { C, CARD, FOOTER_H, SCREEN, SIDEBAR_W } from './theme';

/** Project sidebar (Traces selected), the inset content card with its page header, and the footer strip. */
const NAV: (string | [string, ReactNode, boolean?])[] = [
  ['Dashboards', <LayoutDashboard size={16} />],
  'Investigate',
  ['Traces', <Rows4 size={16} />, true],
  ['Signals', <Radio size={16} />],
  ['SQL editor', <SquareTerminal size={16} />],
  ['Agent versions', <GitBranch size={16} />],
  'Improve',
  ['Evaluations', <FlaskConical size={16} />],
  ['Datasets', <Database size={16} />],
  ['Labeling', <Pen size={16} />],
  ['Playgrounds', <PlayCircle size={16} />],
  ['Debugger', <GitFork size={16} />],
  'Settings',
  ['Settings', <Settings size={16} />],
];

function Sidebar() {
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: SIDEBAR_W, height: SCREEN.h, background: C.sidebar, padding: '10px 8px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', height: 32, padding: '0 8px', fontSize: 14, fontWeight: 500 }}>
        {PROJECT} <ChevronDown size={14} style={{ marginLeft: 4 }} />
        <Bell size={15} color={C.fg2} style={{ marginLeft: 'auto' }} />
      </div>
      <div style={{ marginTop: 8 }}>
        {NAV.map((n, i) =>
          typeof n === 'string' ? (
            <div key={i} style={{ height: 32, display: 'flex', alignItems: 'flex-end', padding: '0 8px 6px', fontSize: 12, color: C.muted, marginTop: 12 }}>
              {n}
            </div>
          ) : (
            <div key={i} style={{ height: 32, display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px', borderRadius: 6, fontSize: 14, color: n[2] ? C.fg : C.fg2, background: n[2] ? C.e2 : undefined }}>
              {n[1]}
              {n[0]}
              {n[0] === 'Signals' && <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
              {n[0] === 'Agent versions' && <sup style={{ fontSize: 9, color: C.primary, marginLeft: -4 }}>beta</sup>}
            </div>
          ),
        )}
      </div>
    </div>
  );
}

function Footer() {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: FOOTER_H, display: 'flex', alignItems: 'center', gap: 16, padding: '0 14px', fontSize: 12, color: C.muted }}>
      <span style={{ fontWeight: 600, color: C.fg2 }}>laminar</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <BookOpen size={12} /> Docs
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <CalendarDays size={12} /> Book a demo
      </span>
    </div>
  );
}

export function Shell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.sidebar, fontFamily: INTER, color: C.fg, WebkitFontSmoothing: 'antialiased' }}>
      <Sidebar />
      <Footer />
      <div
        style={{
          position: 'absolute',
          left: CARD.x,
          top: CARD.y,
          width: CARD.w,
          height: CARD.h,
          background: C.bg,
          border: `1px solid ${C.s450}`,
          borderRight: 'none',
          borderRadius: '8px 0 0 8px',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 48, display: 'flex', alignItems: 'center', gap: 6, padding: '0 14px', fontWeight: 500, fontSize: 16 }}>
          <PanelLeft size={16} />
          <span style={{ marginLeft: 6 }}>{title}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

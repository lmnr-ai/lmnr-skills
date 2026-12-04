import { PanelLeft } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { INTER } from '../fonts';
import { C, SCREEN } from './theme';

/** The content card: breadcrumb header over the page. No sidebar, no browser chrome. */
export function Shell({
  crumbs,
  header,
  children,
  width = SCREEN.w,
  headerStyle,
}: {
  crumbs: string[];
  header?: ReactNode;
  children: ReactNode;
  width?: number;
  headerStyle?: CSSProperties;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height: SCREEN.h,
        background: C.bg,
        fontFamily: INTER,
        color: C.fg,
        overflow: 'hidden',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 48, display: 'flex', alignItems: 'center', padding: '0 16px 0 10px', fontWeight: 500, fontSize: 16, ...headerStyle }}>
        {/* SidebarTrigger (size-7) */}
        <span style={{ width: 28, height: 28, display: 'grid', placeItems: 'center', color: C.fg, marginRight: 2 }}>
          <PanelLeft size={16} />
        </span>
        {crumbs.map((c, i) => (
          <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
            {i > 0 && <span style={{ color: C.fg2, opacity: 0.4, padding: '0 2px' }}>/</span>}
            <span style={{ color: i === crumbs.length - 1 ? C.fg : C.fg2, padding: '2px 8px', borderRadius: 8 }}>{c}</span>
          </span>
        ))}
        {header}
      </div>
      {children}
    </div>
  );
}

type Variant = 'default' | 'ghost2' | 'outline' | 'secondary' | 'outlinePrimary';

const VARIANTS: Record<Variant, CSSProperties> = {
  default: { background: 'rgba(208,117,78,0.9)', color: 'rgba(230,230,230,0.9)', border: '1px solid rgba(255,255,255,0.25)' },
  ghost2: { background: C.e2, color: C.fg, border: '1px solid transparent' },
  outline: { background: 'transparent', color: C.fg, border: `1px solid ${C.s550}` },
  secondary: { background: C.s300, color: C.fg2, border: '1px solid rgba(181,181,181,0.2)' },
  outlinePrimary: { background: 'transparent', color: C.primary, border: `1px solid ${C.primary}` },
};

/** shadcn Button from components/ui/button.tsx: 28px, 6px radius, 12px/500. */
export const Btn = ({
  children,
  variant = 'ghost2',
  pressed = 0,
  hover = 0,
  h = 28,
  style,
}: {
  children: ReactNode;
  variant?: Variant;
  pressed?: number;
  hover?: number;
  h?: number;
  style?: CSSProperties;
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      height: h,
      padding: '0 8px',
      boxSizing: 'border-box',
      borderRadius: 6,
      fontSize: 12,
      fontWeight: 500,
      lineHeight: 1,
      whiteSpace: 'nowrap',
      ...VARIANTS[variant],
      backgroundImage: hover ? `linear-gradient(rgba(255,255,255,${0.06 * hover}), rgba(255,255,255,${0.06 * hover}))` : undefined,
      transform: `scale(${1 - 0.05 * pressed})`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Small segmented tabs (components/ui/tabs.tsx). */
export const Tabs = ({ items, active = 0 }: { items: string[]; active?: number }) => (
  <div style={{ display: 'inline-flex', height: 28, boxSizing: 'border-box', padding: 3, borderRadius: 8, background: C.s450 }}>
    {items.map((it, i) => (
      <div
        key={it}
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          borderRadius: 6,
          fontSize: 12,
          fontWeight: 500,
          color: C.fg,
          background: i === active ? C.bg : 'transparent',
          boxShadow: i === active ? '0 1px 2px rgba(0,0,0,.3)' : undefined,
        }}
      >
        {it}
      </div>
    ))}
  </div>
);

/** LinkChip (components/.../span-reference): how Laminar links render in markdown. */
export const LinkChip = ({ icon, label, active = 0 }: { icon?: ReactNode; label: string; active?: number }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      borderRadius: 4,
      padding: icon ? '1px 4px' : '1px 4px 1px 6px',
      background: `rgba(157,157,157,${0.2 + 0.1 * active})`,
      fontSize: 14,
      lineHeight: '20px',
      color: C.fg2,
      verticalAlign: 'baseline',
    }}
  >
    {icon}
    {label}
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  </span>
);

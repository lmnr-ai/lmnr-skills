import { ChevronRight, ChevronsUpDown, Copy, FolderInput, PanelLeft, Pen, Plus, RefreshCw, SquarePen, Trash2 } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { DASHBOARD } from '../data';
import { ChartCard, HBarChart, LineChart, TableChart, ValueChart } from './Charts';
import { overlayBg, type ClickState } from './Cursor';
import { C, L } from './theme';

const outline: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  height: 28,
  padding: '0 8px',
  boxSizing: 'border-box',
  border: `1px solid ${C.s550}`,
  borderRadius: 6,
  fontSize: 12,
  fontWeight: 500,
  color: C.fg,
  whiteSpace: 'nowrap',
};

/** The page header (components/ui/header): sidebar trigger, breadcrumb, then the page's own controls. */
export function PageHeader({ crumbs, children }: { crumbs: string[]; children?: ReactNode }) {
  return (
    <div style={{ position: 'absolute', left: L.page.x0, top: L.card.y0 + 1, width: L.page.x1 - L.page.x0, height: L.header, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 16px 0 10px', gap: 0 }}>
      <span style={{ width: 28, height: 28, display: 'grid', placeItems: 'center', color: C.fg, marginRight: 2, flexShrink: 0 }}>
        <PanelLeft size={16} />
      </span>
      {crumbs.map((c, i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center', fontSize: 16, fontWeight: 500, flexShrink: 0 }}>
          {i > 0 && <span style={{ color: C.fg2, opacity: 0.4, padding: '0 2px' }}>/</span>}
          <span style={{ color: i === crumbs.length - 1 ? C.fg : C.fg2, padding: '2px 8px' }}>{c}</span>
        </span>
      ))}
      {children}
    </div>
  );
}

/** dashboards.tsx header: picker, date range, group-by, Refresh … "+ Chart". */
function DashboardControls() {
  return (
    <>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16, fontWeight: 500, color: C.fg, padding: '2px 6px', marginLeft: 4, flexShrink: 0 }}>
        {DASHBOARD} <ChevronsUpDown size={14} color={C.muted} />
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8, flex: 1, minWidth: 0 }}>
        <span style={{ ...outline, minWidth: 0, flexShrink: 1, overflow: 'hidden' }}>
          <span style={{ background: C.e2, borderRadius: 4, padding: '1px 5px', fontSize: 11 }}>7d</span>
          <span style={{ color: C.fg2, overflow: 'hidden', textOverflow: 'ellipsis' }}>Nov 27, 12:00 AM - Dec 4, 12:00 AM</span>
        </span>
        <span style={{ ...outline, flexShrink: 0 }}>
          By day <ChevronsUpDown size={12} color={C.muted} />
        </span>
        <span style={{ ...outline, flexShrink: 0 }}>
          <RefreshCw size={14} /> Refresh
        </span>
        <span style={{ ...outline, flexShrink: 0, marginLeft: 'auto', background: 'rgba(208,117,78,0.9)', border: '1px solid rgba(255,255,255,0.25)' }}>
          <Plus size={14} /> Chart
        </span>
      </div>
    </>
  );
}

/** DropdownMenuContent (w-32, align end) under a chart's "More options". `edit` is the Edit item's hover/press. */
function ChartMenu({ x, y, edit }: { x: number; y: number; edit: ClickState }) {
  const items: [ReactNode, string][] = [
    [<Pen size={14} />, 'Rename'],
    [<SquarePen size={14} />, 'Edit'],
    [<Copy size={14} />, 'Duplicate'],
    [<FolderInput size={14} />, 'Move to'],
    [<Trash2 size={14} />, 'Delete'],
  ];
  return (
    <div style={{ position: 'absolute', left: x - 128, top: y, width: 128, boxSizing: 'border-box', padding: 4, borderRadius: 8, background: C.s300, border: `1px solid ${C.s500}`, boxShadow: '0 8px 24px rgba(0,0,0,.5)' }}>
      {items.map(([icon, label]) => (
        <div
          key={label}
          style={{
            height: 30,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0 8px',
            borderRadius: 4,
            fontSize: 14,
            color: label === 'Delete' ? '#e5534b' : C.fg,
            background: label === 'Edit' ? overlayBg(edit) : 'transparent',
          }}
        >
          {icon}
          {label}
          {label === 'Move to' && <ChevronRight size={14} style={{ marginLeft: 'auto' }} color={C.muted} />}
        </div>
      ))}
    </div>
  );
}

export const MENU_EDIT_Y = 30 + 15 + 4; // Edit row centre, below the menu's top

/**
 * The dashboard: empty until the agent's charts land (`shown` of them, in L.charts order), then the grid.
 * `menuBtn` is the line chart's "More options" button state, `menuOpen` opens its menu, `edit` is the Edit item's.
 */
export function DashboardPage({ shown, menuBtn, menuOpen, edit, lineDraw }: { shown: number; menuBtn: ClickState; menuOpen: boolean; edit: ClickState; lineDraw: number }) {
  const { charts } = L;
  const menuAt = { x: charts.perModel.x + charts.perModel.w - 12, y: charts.perModel.y + 12 + 24 + 4 };
  return (
    <>
      <PageHeader crumbs={['Dashboards']}>
        <span style={{ color: C.fg2, opacity: 0.4, fontSize: 16 }}>/</span>
        <DashboardControls />
      </PageHeader>
      {shown === 0 && (
        <div style={{ position: 'absolute', left: L.page.x0, width: L.page.x1 - L.page.x0, top: L.card.y0 + L.header, bottom: 900 - L.card.y1, display: 'grid', placeItems: 'center', fontSize: 14, color: C.muted }}>
          This dashboard has no charts yet.
        </div>
      )}
      {shown >= 1 && (
        <ChartCard name="Total spend" box={charts.total}>
          <ValueChart size={44} />
        </ChartCard>
      )}
      {shown >= 2 && (
        <ChartCard name="Cost per model" box={charts.perModel} menu={menuBtn}>
          <LineChart w={charts.perModel.w - 26} h={charts.perModel.h - 26 - 30} draw={lineDraw} />
        </ChartCard>
      )}
      {shown >= 3 && (
        <ChartCard name="Cost by model" box={charts.byModel}>
          <HBarChart />
        </ChartCard>
      )}
      {shown >= 4 && (
        <ChartCard name="Priciest traces" box={charts.traces}>
          <TableChart />
        </ChartCard>
      )}
      {menuOpen && <ChartMenu x={menuAt.x} y={menuAt.y} edit={edit} />}
    </>
  );
}

export const menuButton = () => ({ x: L.charts.perModel.x + L.charts.perModel.w - 12 - 12, y: L.charts.perModel.y + 12 + 12 });
export const editItem = () => ({ x: L.charts.perModel.x + L.charts.perModel.w - 12 - 128 + 40, y: L.charts.perModel.y + 12 + 24 + 4 + MENU_EDIT_Y });


/**
 * A GitHub pull request, "Files changed" tab (dark), as a still image in the world.
 * Simplified from github.com's layout; filled with the fix Laminar Agent opened (#482).
 */
import {
  ChartLine,
  ChevronDown,
  CircleDot,
  CirclePlay,
  Code,
  Copy,
  Ellipsis,
  File,
  FileDiff,
  Folder,
  GitCommitHorizontal,
  GitPullRequest,
  ListChecks,
  MessagesSquare,
  Search,
  Settings,
  Shield,
  SquareDot,
  SquarePlus,
  Table,
  UnfoldVertical,
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { INTER, MONO } from '../fonts';
import { PR, REPO } from '../data';
import { ease, prog } from '../lib/anim';
import { T } from '../timeline';

/**
 * Built in three beats, matching the subtitle "The eval cases and the fix are in a PR.":
 * T.prEvals the eval files and fixtures fill the tree; T.prFix the src files and the diff, line by line;
 * T.prChrome the repo header, title, tabs and toolbar slide down from the top, pushing the tree and diff down.
 */
const TREE_GAP = 0.035; // s between file-tree lines
const DIFF_GAP = 0.016; // s between diff lines
/** A line arriving: fades in while sliding a few px from the left. */
const lineIn = (t: number, at: number): CSSProperties => {
  const p = prog(t, at, 0.25, ease.out);
  return { opacity: p, transform: `translateX(${(1 - p) * -10}px)` };
};

export const PR_PAGE = { w: 1440, h: 900 };

const G = {
  header: '#010409',
  bg: '#0d1117',
  border: '#3d444d',
  fg: '#f0f6fc',
  muted: '#9198a1',
  blue: '#4493f8',
  blueBg: 'rgba(56,139,253,0.15)',
  green: '#238636',
  add: '#3fb950',
  del: '#f85149',
  addLine: 'rgba(46,160,67,0.15)',
  addNum: 'rgba(46,160,67,0.3)',
  delLine: 'rgba(248,81,73,0.1)',
  delNum: 'rgba(248,81,73,0.3)',
  hunk: 'rgba(56,139,253,0.1)',
  hunkNum: 'rgba(56,139,253,0.2)',
  tab: '#f78166',
  chip: '#2f353d',
};
// Syntax colors (GitHub dark)
const SX = { kw: '#ff7b72', str: '#a5d6ff', fn: '#d2a8ff', lit: '#79c0ff', plain: '#f0f6fc' };

const ic = { size: 16, strokeWidth: 1.75, color: G.muted } as const;

const Count = ({ n }: { n: number }) => (
  <span style={{ marginLeft: 8, padding: '0 6px', borderRadius: 20, background: G.chip, fontSize: 12, fontWeight: 500, color: G.fg, lineHeight: '18px' }}>{n}</span>
);

const NavItem = ({ icon, label, n, on }: { icon: ReactNode; label: string; n?: number; on?: boolean }) => (
  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px', height: 48, color: G.fg, fontSize: 14, fontWeight: on ? 600 : 400 }}>
    {icon}
    {label}
    {n !== undefined && <Count n={n} />}
    {on && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, background: G.tab, borderRadius: 2 }} />}
  </div>
);

const Branch = ({ children }: { children: ReactNode }) => (
  <span style={{ fontFamily: MONO, fontSize: 12, color: G.blue, background: G.blueBg, padding: '2px 6px', borderRadius: 6 }}>{children}</span>
);

const Tab = ({ icon, label, n, on }: { icon: ReactNode; label: string; n: number; on?: boolean }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      height: 40,
      padding: '0 16px',
      fontSize: 14,
      color: on ? G.fg : G.muted,
      border: on ? `1px solid ${G.border}` : '1px solid transparent',
      borderBottom: on ? `1px solid ${G.bg}` : '1px solid transparent',
      borderRadius: '6px 6px 0 0',
      marginBottom: -1,
      background: on ? G.bg : 'transparent',
    }}
  >
    {icon}
    {label}
    <Count n={n} />
  </div>
);

const Squares = ({ add, del, of = 5 }: { add: number; del: number; of?: number }) => (
  <span style={{ display: 'inline-flex', gap: 1 }}>
    {Array.from({ length: of }, (_, i) => (
      <span key={i} style={{ width: 8, height: 8, borderRadius: 1, background: i < add ? G.add : i < add + del ? G.del : G.chip }} />
    ))}
  </span>
);

const Drop = ({ children }: { children: ReactNode }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: G.muted, fontSize: 12 }}>
    {children}
    <ChevronDown size={12} color={G.muted} />
  </span>
);

// ── File tree ───────────────────────────────────────────────────────────
type Node = { name: string; depth: number; dir?: boolean; status?: 'add' | 'mod'; on?: boolean; add?: number; del?: number };
const ev = (name: string, add: number): Node => ({ name, depth: 2, status: 'add', add, del: 0 });
const TREE: Node[] = [
  { name: 'evals', depth: 0, dir: true },
  { name: 'refunds', depth: 1, dir: true },
  ev('ask-order-id.eval.ts', 42),
  ev('double-charge.eval.ts', 38),
  ev('no-order-id.eval.ts', 35),
  ev('partial-refund.eval.ts', 47),
  ev('lookup-first.eval.ts', 51),
  ev('refund-limit.eval.ts', 33),
  ev('wrong-customer.eval.ts', 40),
  { name: 'fixtures', depth: 1, dir: true },
  { name: 'orders.json', depth: 2, status: 'add', add: 86, del: 0 },
  { name: 'profiles.json', depth: 2, status: 'add', add: 24, del: 0 },
  { name: 'src', depth: 0, dir: true },
  { name: 'prompts', depth: 1, dir: true },
  { name: 'support.ts', depth: 2, status: 'mod', add: 3, del: 3 },
  { name: 'tools', depth: 1, dir: true },
  { name: 'refunds.ts', depth: 2, status: 'mod', on: true, add: 24, del: 6 },
];
const CHANGED = TREE.filter((n) => !n.dir);
const SRC_AT = TREE.findIndex((n) => n.name === 'src');
/** When tree line i arrives: the evals block from T.prEvals, the src block from T.prFix. */
const treeAt = (i: number) => (i < SRC_AT ? T.prEvals + 0.1 + i * TREE_GAP : T.prFix + (i - SRC_AT) * TREE_GAP);
/** The diff starts once the src lines are in. */
const diffAt = () => T.prFix + (TREE.length - SRC_AT) * TREE_GAP;

function FileTree({ t }: { t: number }) {
  return (
    <div style={{ width: 280, flexShrink: 0 }}>
      <div style={{ ...lineIn(t, T.prEvals), display: 'flex', alignItems: 'center', gap: 8, height: 32, padding: '0 10px', border: `1px solid ${G.border}`, borderRadius: 6, color: G.muted, fontSize: 14 }}>
        <Search {...ic} />
        Filter changed files
      </div>
      <div style={{ marginTop: 12 }}>
        {TREE.map((n, i) => (
          <div
            key={n.depth + n.name}
            style={{
              ...lineIn(t, treeAt(i)),
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              height: 32,
              paddingLeft: 8 + n.depth * 16,
              paddingRight: 8,
              borderRadius: 6,
              background: n.on ? 'rgba(101,108,118,0.2)' : 'transparent',
              fontSize: 14,
              color: G.fg,
            }}
          >
            {n.dir ? (
              <>
                <ChevronDown size={14} color={G.muted} />
                <Folder size={16} color={G.muted} fill={G.muted} />
              </>
            ) : (
              <File {...ic} style={{ marginLeft: 20 }} />
            )}
            <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.name}</span>
            {n.status === 'add' && <SquarePlus size={16} color={G.add} strokeWidth={1.75} />}
            {n.status === 'mod' && <SquareDot size={16} color="#d29922" strokeWidth={1.75} />}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Diff ────────────────────────────────────────────────────────────────
type Line = { kind: 'ctx' | 'add' | 'del' | 'hunk'; a?: number; b?: number; text: string };
const L = (kind: Line['kind'], a: number | undefined, b: number | undefined, text: string): Line => ({ kind, a, b, text });

const DIFF: Line[] = [
  L('hunk', undefined, undefined, '@@ -12,9 +12,9 @@ import { tool } from "../agent";'),
  L('ctx', 12, 12, 'export const issueRefund = tool({'),
  L('ctx', 13, 13, '  name: "issue_refund",'),
  L('del', 14, undefined, '  description: "Refund a customer\'s order.",'),
  L('add', undefined, 14, '  description: "Refund a verified order. Call lookup_order first.",'),
  L('ctx', 15, 15, '  parameters: z.object({'),
  L('del', 16, undefined, '    orderId: z.string().optional(),'),
  L('add', undefined, 16, '    orderId: z.string(),'),
  L('ctx', 17, 17, '    amount: z.number(),'),
  L('ctx', 18, 18, '  }),'),
  L('hunk', undefined, undefined, '@@ -24,6 +24,16 @@ export const issueRefund = tool({'),
  L('ctx', 24, 24, '  async run({ orderId, amount }, ctx) {'),
  L('add', undefined, 25, '    const order = ctx.memory.get(`order:${orderId}`);'),
  L('add', undefined, 26, '    if (!order) {'),
  L('add', undefined, 27, '      return { ok: false, error: "Call lookup_order before refunding." };'),
  L('add', undefined, 28, '    }'),
  L('add', undefined, 29, '    if (order.status === "refunded") {'),
  L('add', undefined, 30, '      return { ok: false, error: "Order already refunded." };'),
  L('add', undefined, 31, '    }'),
  L('add', undefined, 32, '    if (order.customerId !== ctx.customer.id) {'),
  L('add', undefined, 33, '      return { ok: false, error: "Order belongs to another customer." };'),
  L('add', undefined, 34, '    }'),
  L('ctx', 25, 35, '    const refund = await payments.refund(orderId, amount);'),
  L('ctx', 26, 36, '    return { ok: true, refundId: refund.id };'),
  L('ctx', 27, 37, '  },'),
];

const KW = new Set(['export', 'const', 'async', 'await', 'return', 'if', 'import', 'from', 'function']);
const LIT = new Set(['true', 'false', 'null', 'undefined']);

/** Minimal TS highlighter: strings, keywords, literals, calls. */
function highlight(src: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /("[^"]*"|`[^`]*`|'[^']*'|\b[A-Za-z_$][\w$]*\b(?=\s*\()|\b[A-Za-z_$][\w$]*\b|\d+|[^\w"'`]+)/g;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(src))) {
    const s = m[0];
    let c = SX.plain;
    if (/^["'`]/.test(s)) c = SX.str;
    else if (KW.has(s)) c = SX.kw;
    else if (LIT.has(s) || /^\d/.test(s)) c = SX.lit;
    else if (/^[A-Za-z_$]/.test(s) && /^\s*\(/.test(src.slice(m.index + s.length))) c = SX.fn;
    out.push(
      <span key={k++} style={{ color: c }}>
        {s}
      </span>,
    );
  }
  return out;
}

const ROW = 20;
/** Height of the header block (repo header → toolbar), measured; it grows from 0 to this as it slides in. */
const CHROME_H = 298;
function DiffRow({ l, style }: { l: Line; style?: CSSProperties }) {
  const bg = l.kind === 'add' ? G.addLine : l.kind === 'del' ? G.delLine : l.kind === 'hunk' ? G.hunk : 'transparent';
  const num = l.kind === 'add' ? G.addNum : l.kind === 'del' ? G.delNum : l.kind === 'hunk' ? G.hunkNum : 'transparent';
  const numStyle: CSSProperties = { width: 50, textAlign: 'right', paddingRight: 10, color: l.kind === 'ctx' ? G.muted : G.fg, background: num, flexShrink: 0 };
  return (
    <div style={{ display: 'flex', height: ROW, lineHeight: `${ROW}px`, background: bg, fontFamily: MONO, fontSize: 12, ...style }}>
      {l.kind === 'hunk' ? (
        <div style={{ width: 100, background: num, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <UnfoldVertical size={14} color={G.muted} />
        </div>
      ) : (
        <>
          <div style={numStyle}>{l.a ?? ''}</div>
          <div style={numStyle}>{l.b ?? ''}</div>
        </>
      )}
      <div style={{ width: 22, textAlign: 'center', color: G.fg, flexShrink: 0 }}>{l.kind === 'add' ? '+' : l.kind === 'del' ? '-' : ''}</div>
      <div style={{ whiteSpace: 'pre', color: l.kind === 'hunk' ? G.muted : SX.plain }}>{l.kind === 'hunk' ? l.text : highlight(l.text)}</div>
    </div>
  );
}

function DiffFile({ t }: { t: number }) {
  const f = PR.files[0];
  const at = diffAt();
  return (
    <div style={{ flex: 1, minWidth: 0, alignSelf: 'stretch', border: `1px solid ${G.border}`, borderRadius: 6, overflow: 'hidden', opacity: prog(t, at, 0.3) }}>
      <div style={{ ...lineIn(t, at), display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 12px', borderBottom: `1px solid ${G.border}`, background: '#151b23', fontSize: 12 }}>
        <ChevronDown size={16} color={G.muted} />
        <UnfoldVertical size={14} color={G.muted} />
        <span style={{ fontFamily: MONO, color: G.fg }}>{f.add + f.del}</span>
        <Squares add={4} del={1} />
        <span style={{ fontFamily: MONO, color: G.fg, fontSize: 12 }}>{f.path}</span>
        <Copy size={14} color={G.muted} />
        <span style={{ flex: 1 }} />
        <Ellipsis size={16} color={G.muted} />
      </div>
      {DIFF.map((l, i) => (
        <DiffRow key={i} l={l} style={lineIn(t, at + 0.1 + i * DIFF_GAP)} />
      ))}
    </div>
  );
}

// ── Page ────────────────────────────────────────────────────────────────
export function PrPage({ t, style }: { t: number; style?: CSSProperties }) {
  const chrome = prog(t, T.prChrome, 0.8, ease.camera);
  const [owner, repo] = REPO.split('/');
  const add = CHANGED.reduce((n, f) => n + (f.add ?? 0), 0);
  const del = CHANGED.reduce((n, f) => n + (f.del ?? 0), 0);
  return (
    <div
      style={{
        width: PR_PAGE.w,
        height: PR_PAGE.h,
        background: G.bg,
        color: G.fg,
        fontFamily: INTER,
        borderRadius: 16,
        border: `1px solid ${G.border}`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        ...style,
      }}
    >
      {/* Repo header, title, tabs and toolbar: slide down from above the top edge, their space growing so they push the tree and diff down */}
      <div style={{ height: chrome * CHROME_H, overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ height: CHROME_H, transform: `translateY(${(chrome - 1) * CHROME_H}px)` }}>
      <div style={{ background: G.header, borderBottom: `1px solid ${G.border}`, padding: '0 16px' }}>
        <div style={{ height: 40, display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, paddingTop: 8 }}>
          <span>{owner}</span>
          <span style={{ color: G.muted }}>/</span>
          <span style={{ fontWeight: 600 }}>{repo}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <NavItem icon={<Code {...ic} />} label="Code" />
          <NavItem icon={<CircleDot {...ic} />} label="Issues" n={12} />
          <NavItem icon={<GitPullRequest {...ic} />} label="Pull requests" n={4} on />
          <NavItem icon={<MessagesSquare {...ic} />} label="Discussions" />
          <NavItem icon={<CirclePlay {...ic} />} label="Actions" />
          <NavItem icon={<Table {...ic} />} label="Projects" />
          <NavItem icon={<Shield {...ic} />} label="Security" />
          <NavItem icon={<ChartLine {...ic} />} label="Insights" />
        </div>
      </div>

      <div style={{ padding: '24px 24px 0' }}>
        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontSize: 30, fontWeight: 400, letterSpacing: -0.3 }}>{PR.title}</span>
          <span style={{ fontSize: 30, fontWeight: 300, color: G.muted }}>#{PR.number}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 14, color: G.muted }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 12px', borderRadius: 20, background: G.green, color: '#fff', fontWeight: 500 }}>
            <GitPullRequest size={16} color="#fff" strokeWidth={2} />
            Open
          </span>
          <span>
            <b style={{ color: G.fg, fontWeight: 600 }}>laminar-agent</b> wants to merge 1 commit into
          </span>
          <Branch>main</Branch>
          <span>from</span>
          <Branch>laminar/refund-order-lookup</Branch>
          <Copy size={14} color={G.muted} />
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 20, borderBottom: `1px solid ${G.border}` }}>
          <Tab icon={<MessagesSquare {...ic} />} label="Conversation" n={1} />
          <Tab icon={<GitCommitHorizontal {...ic} />} label="Commits" n={1} />
          <Tab icon={<ListChecks {...ic} />} label="Checks" n={3} />
          <Tab icon={<FileDiff {...ic} color={G.fg} />} label="Files changed" n={CHANGED.length} on />
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, paddingBottom: 10, fontFamily: MONO, fontSize: 12 }}>
            <span style={{ color: G.add }}>+{add}</span>
            <span style={{ color: G.del }}>−{del}</span>
            <Squares add={4} del={1} />
          </span>
        </div>

        {/* Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 52 }}>
          <Drop>
            Changes from <b style={{ color: G.fg, fontWeight: 600, marginLeft: 3 }}>all commits</b>
          </Drop>
          <Drop>File filter</Drop>
          <Drop>Conversations</Drop>
          <Drop>
            <Settings size={14} color={G.muted} />
          </Drop>
        </div>

      </div>
      </div>
      </div>

      {/* Tree + diff: fill the rest of the page, so the diff card reaches the bottom edge */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'flex-start', gap: 16, padding: `${(1 - chrome) * 24}px 24px ${(1 - chrome) * 24}px` }}>
        <FileTree t={t} />
        <DiffFile t={t} />
      </div>
    </div>
  );
}

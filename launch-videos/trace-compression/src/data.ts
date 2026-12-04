/**
 * All demo data and copy in one place. The usage numbers are fictional but consistent with the
 * landing page's "20x cheaper storage": every day 95% of the bytes are compressed away (1/20 is stored).
 */
import { rand } from './lib/anim';

// ── Diagram: an agent run of 7 LLM calls (the blog's figure: 28 messages naive, 7 unique) ──
export const CALLS = 7;
/** Messages written without dedup: call k resends the k−1 before it plus one new one. */
export const NAIVE = (CALLS * (CALLS + 1)) / 2; // 28
/** Relative length of each message's text line, so the same message reads the same in every column. */
export const MSG_LEN = [0.62, 0.38, 0.8, 0.5, 0.7, 0.32, 0.56];

// ── Usage page (Scale plan: $250, 100 GB data and $50 Signals included, then $1 / GB) ──
export const PROJECT = 'support-agent';
export const PLAN = { name: 'Scale', base: 250, includedGB: 100, perGB: 1, includedSignals: 50 };
export const CYCLE = { start: 'Nov 14', end: 'Dec 14', daysLeft: 10 };
export const COMPRESSED_SHARE = 0.95; // 20x

const DAY0 = Date.UTC(2026, 10, 14); // Nov 14
const fmtDay = (i: number) => new Date(DAY0 + i * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** 30 days in the cycle; usage so far for the first 21 (through Dec 4). */
export const DAYS_IN_CYCLE = 30;
export const DAYS = Array.from({ length: 21 }, (_, i) => {
  const weekend = [1, 2, 8, 9, 15, 16].includes(i); // Nov 15–16, 22–23, 29–30
  const used = (weekend ? 1.35 : 2.45) * (0.85 + 0.3 * rand(i + 3)) * (1 + i * 0.012); // GB counted as usage
  return {
    date: fmtDay(i),
    used,
    compressed: (used * COMPRESSED_SHARE) / (1 - COMPRESSED_SHARE), // 19× what is stored
    signals: (weekend ? 0.8 : 1.75) * (0.8 + 0.4 * rand(i + 40)), // $
  };
});
export const dayLabel = fmtDay;

const sum = (f: (d: (typeof DAYS)[number]) => number) => DAYS.reduce((a, d) => a + f(d), 0);
export const USED_GB = sum((d) => d.used);
export const COMPRESSED_GB = sum((d) => d.compressed);
export const SIGNALS_USD = sum((d) => d.signals);

export const formatGB = (gb: number) => `${gb.toFixed(2)} GB`;
export const formatUsd = (usd: number) => `$${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

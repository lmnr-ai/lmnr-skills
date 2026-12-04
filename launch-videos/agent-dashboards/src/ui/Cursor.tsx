import { press } from '../lib/anim';

/** macOS-style pointer, drawn in screen coordinates so it zooms with the camera. */
export function Cursor({ x, y, opacity, clicks, t }: { x: number; y: number; opacity: number; clicks: number[]; t: number }) {
  if (opacity <= 0) return null;
  const p = Math.max(0, ...clicks.map((c) => press(t, c, 0.24)));
  // Ripple after each click.
  const ripples = clicks
    .map((c) => (t - c) / 0.45)
    .filter((r) => r > 0 && r < 1)
    .map((r, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: -18,
          top: -18,
          width: 36,
          height: 36,
          borderRadius: 18,
          border: '2px solid rgba(47,109,218,.6)',
          transform: `scale(${0.4 + r * 0.9})`,
          opacity: 1 - r,
        }}
      />
    ));
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity, pointerEvents: 'none', zIndex: 50 }}>
      {ripples}
      <svg
        width={22}
        height={26}
        viewBox="0 0 22 26"
        style={{ position: 'absolute', left: -3, top: -2, transform: `scale(${1 - 0.14 * p})`, transformOrigin: '3px 2px', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.3))' }}
      >
        <path d="M3 2 L3 20 L7.6 15.8 L10.6 23 L13.6 21.7 L10.7 14.7 L17 14.7 Z" fill="#111" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
}

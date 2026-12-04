/**
 * macOS-style pointer, drawn in screen coordinates so it zooms with the camera. It has no click effect of its own:
 * the clicked element shows the click with its hover and active background (see `clickState`).
 */
export function Cursor({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity, pointerEvents: 'none', zIndex: 50 }}>
      <svg width={22} height={26} viewBox="0 0 22 26" style={{ position: 'absolute', left: -3, top: -2, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.3))' }}>
        <path d="M3 2 L3 20 L7.6 15.8 L10.6 23 L13.6 21.7 L10.7 14.7 L17 14.7 Z" fill="#111" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export type ClickState = 'idle' | 'hover' | 'active';

/** Idle until the cursor arrives (`hoverFrom`), hovered until the click, active (pressed) for a moment on it. */
export function clickState(t: number, hoverFrom: number, click: number, until = Infinity): ClickState {
  if (t >= click - 0.04 && t < click + 0.16) return 'active';
  if (t >= hoverFrom && t < until) return 'hover';
  return 'idle';
}

/** overlay-hover / overlay-selected (globals.css): white 6% on hover, 10% while pressed. */
export const overlayBg = (s: ClickState) => (s === 'active' ? 'rgba(255,255,255,0.10)' : s === 'hover' ? 'rgba(255,255,255,0.06)' : 'transparent');

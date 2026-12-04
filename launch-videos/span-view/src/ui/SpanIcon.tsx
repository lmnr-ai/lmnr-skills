import { Bolt, Braces, CircleAlert, MessageCircle } from 'lucide-react';
import { C } from './theme';

type IconKind = 'LLM' | 'TOOL' | 'DEFAULT';

/** Span-type chip as in components/traces/span-type-icon.tsx: white icon on the type colour, red on error. */
export const SpanIcon = ({ s, size = 20, icon = 14 }: { s: { kind: IconKind; error?: boolean }; size?: number; icon?: number }) => (
  <span
    style={{
      width: size,
      height: size,
      borderRadius: 4,
      display: 'grid',
      placeItems: 'center',
      background: s.error ? C.redIcon : s.kind === 'LLM' ? C.purpleIcon : s.kind === 'TOOL' ? C.yellowIcon : C.blueIcon,
      color: '#fff',
      flex: 'none',
    }}
  >
    {s.error ? <CircleAlert size={icon} /> : s.kind === 'LLM' ? <MessageCircle size={icon} /> : s.kind === 'TOOL' ? <Bolt size={icon} /> : <Braces size={icon} />}
  </span>
);

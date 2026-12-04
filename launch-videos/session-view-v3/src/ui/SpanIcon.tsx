import { Bolt, CircleAlert, MessageCircle } from 'lucide-react';
import type { Span } from '../data';
import { C } from './theme';

/** Span-type chip as in components/traces/span-type-icon.tsx: white icon on the type colour, red on error. */
export const SpanIcon = ({ s, size = 20 }: { s: Pick<Span, 'kind' | 'error'>; size?: number }) => (
  <span
    style={{
      width: size,
      height: size,
      borderRadius: 4,
      display: 'grid',
      placeItems: 'center',
      background: s.error ? C.redIcon : s.kind === 'LLM' ? C.purpleIcon : C.yellowIcon,
      color: '#fff',
      flex: 'none',
    }}
  >
    {s.error ? <CircleAlert size={size * 0.7} /> : s.kind === 'LLM' ? <MessageCircle size={size * 0.7} /> : <Bolt size={size * 0.7} />}
  </span>
);

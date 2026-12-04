import { ChevronDown, ListFilter } from 'lucide-react';
import { INTER } from '../fonts';
import { SpanIcon } from './SpanIcon';
import { C } from './theme';

/** The traces page behind the side panel (traces-table/columns.tsx): only its left part ever shows. */
const ROWS = [
  ['0f3a…9c21', "Where is my refund for order #4821? It's been two weeks.", '14:02:11', '6.42s'],
  ['b81e…44d0', 'Can I change the delivery address on order #4790?', '14:01:37', '4.10s'],
  ['5c07…e1a9', 'My discount code SAVE15 is not working at checkout.', '14:00:52', '3.88s'],
  ['e2d4…07bb', 'Do you ship to Canada, and how long does it take?', '13:59:16', '2.95s'],
  ['91aa…5f3e', 'I was charged twice for the same order.', '13:58:40', '7.21s'],
  ['3f6b…c802', 'How do I return shoes that are too small?', '13:57:05', '3.47s'],
  ['7a19…2d6c', 'Is the blue rain jacket back in stock in size M?', '13:56:22', '2.61s'],
  ['c4e0…b915', 'Cancel my subscription, please.', '13:55:48', '4.73s'],
  ['08bd…6a47', 'Where can I find my invoice for October?', '13:54:30', '3.02s'],
  ['d5f2…91c0', 'The package says delivered but I never got it.', '13:53:11', '5.66s'],
  ['6e8c…3b74', 'Can I pay with PayPal?', '13:52:09', '1.94s'],
  ['a3c1…f028', 'My order arrived damaged. What should I do?', '13:51:43', '4.38s'],
  ['4b7e…d613', 'Can I add gift wrapping after ordering?', '13:50:58', '2.27s'],
  ['f190…8ac5', 'Why was my card declined?', '13:50:12', '3.91s'],
  ['2ce6…7f0d', 'How long is the warranty on the coffee grinder?', '13:49:34', '2.48s'],
  ['8d43…a2e1', 'Please update the email on my account.', '13:48:47', '3.15s'],
  ['b6f9…0c38', 'Where is my refund for order #4655?', '13:47:20', '5.02s'],
];
const COLS = [{ w: 36 }, { w: 110, h: 'ID' }, { w: 160, h: 'Root span' }, { w: 420, h: 'Input' }, { w: 110, h: 'Timestamp' }, { w: 90, h: 'Duration' }];

export function TracesTable() {
  return (
    <div style={{ position: 'absolute', left: 0, top: 48, right: 0, bottom: 0, fontFamily: INTER, color: C.fg, fontSize: 13 }}>
      <div style={{ display: 'flex', gap: 8, padding: '0 16px 12px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, height: 28, padding: '0 10px', borderRadius: 6, border: `1px solid ${C.s550}`, fontSize: 12, fontWeight: 500 }}>
          <ListFilter size={14} /> Filters
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, height: 28, padding: '0 10px', borderRadius: 6, border: `1px solid ${C.s550}`, fontSize: 12, fontWeight: 500 }}>
          Past 24 hours <ChevronDown size={14} />
        </span>
      </div>
      <div style={{ margin: '0 16px', border: `1px solid ${C.s450}`, borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ display: 'flex', height: 36, alignItems: 'center', background: C.s300, color: C.fg2, fontSize: 12, fontWeight: 500, borderBottom: `1px solid ${C.s450}` }}>
          {COLS.map((c, i) => (
            <span key={i} style={{ width: c.w, flex: 'none', padding: '0 10px', boxSizing: 'border-box' }}>{c.h}</span>
          ))}
        </div>
        {ROWS.map((r, i) => (
          <div key={i} style={{ display: 'flex', height: 40, alignItems: 'center', borderBottom: `1px solid ${C.s450}`, background: i === 0 ? C.e1 : undefined }}>
            <span style={{ width: 36, flex: 'none', display: 'grid', placeItems: 'center' }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: i === 4 ? C.redIcon : 'hsl(142 60% 45%)' }} />
            </span>
            <span style={{ width: 110, flex: 'none', padding: '0 10px', color: C.fg2, fontSize: 12 }}>{r[0]}</span>
            <span style={{ width: 160, flex: 'none', padding: '0 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <SpanIcon s={{ kind: 'DEFAULT' }} size={18} icon={13} />
              support-agent
            </span>
            <span style={{ width: 420, flex: 'none', padding: '0 10px', color: C.fg2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', boxSizing: 'border-box' }}>{r[1]}</span>
            <span style={{ width: 110, flex: 'none', padding: '0 10px', color: C.fg2 }}>{r[2]}</span>
            <span style={{ width: 90, flex: 'none', padding: '0 10px', color: C.fg2 }}>{r[3]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

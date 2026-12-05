import { formatMoney } from './engine.ts';
import type { Change, MarkKind, StatKey, Status, View } from './types.ts';

/**
 * Turns a screen into plain lines of text. No visual design: this is what the
 * terminal player and the plain browser page both print.
 */

const NAMES: Record<StatKey, string> = { health: 'Health', bonds: 'Bonds', knowledge: 'Knowledge', joy: 'Joy' };
const SIGN: Record<MarkKind, string> = { given: '■', happened: '○', chosen: '●' };

function bar(value: number, typical: number | null): string {
  let out = '';
  for (let i = 1; i <= 10; i++) out += i <= value ? '█' : '░';
  return `${out} ${String(value).padStart(2)}${typical === null ? '' : `  (typical ${typical})`}`;
}

export function renderStatus(st: Status): string[] {
  const m = st.money;
  const owner = m.whose === 'you' ? 'You earn' : 'The household lives on';
  const per = m.whose === 'you' ? 'a year' : 'a year for each person';
  const saved = m.savings < 0 ? `${formatMoney(-m.savings)} owed` : `${formatMoney(m.savings)} saved`;
  const line = st.marks.map((x) => SIGN[x.kind]).join('─');
  const lines = [
    `Age ${st.age} · ${st.stage.title} · ${st.where}`,
    `${line}─◌`,
    ...(['health', 'bonds', 'knowledge', 'joy'] as StatKey[]).map((k) => `${NAMES[k].padEnd(10)}${bar(st.stats[k], st.typical ? st.typical.stats[k] : null)}`),
    `${'Money'.padEnd(10)}${saved} · ${owner} ${formatMoney(m.income)} ${per}${st.typical ? `  (typical savings ${formatMoney(st.typical.savings)})` : ''}`,
    `Scene: ${st.home}. People: ${st.people.length ? st.people.join(', ') : 'nobody'}.${st.things.length ? ` Things: ${st.things.join(', ')}.` : ''}`,
  ];
  if (st.lasting.length) lines.push(`In your life (${st.room.used} of ${st.room.of} places used): ${st.lasting.map((l) => l.label).join(', ')}.`);
  return lines;
}

export function renderChange(c: Change): string {
  const up = c.to > c.from;
  if (c.key === 'money') return `${up ? '▲' : '▼'} Money ${formatMoney(c.from)} → ${formatMoney(c.to)}`;
  if (c.key === 'income') return `${up ? '▲' : '▼'} Pay ${formatMoney(c.from)} → ${formatMoney(c.to)} a year`;
  return `${up ? '▲' : '▼'} ${NAMES[c.key]} ${c.from} → ${c.to}`;
}

export function renderView(v: View, withStatus = true): string[] {
  const out: string[] = [];
  if (withStatus && v.kind !== 'ending') out.push(...renderStatus(v.status), '');
  out.push(`== ${v.title} ==`);
  for (const l of v.lines) out.push(`${l.mark ? `${SIGN[l.mark]} ` : ''}${l.small ? `  ${l.text}` : l.text}`);
  if (v.changes.length) out.push(`Changed: ${v.changes.map(renderChange).join(' · ')}`);
  if (v.options) {
    out.push('');
    v.options.forEach((o, i) => {
      if (o.open) {
        out.push(`[${i + 1}] ${o.label}${o.tags.length ? `   ${o.tags.join(' · ')}` : ''}`);
        for (const d of o.detail) out.push(`      ${d}`);
      } else {
        out.push(`[x] ${o.label}`);
        out.push(`      ${o.reason}${o.source ? ` (Source: ${o.source})` : ''}`);
      }
    });
  }
  return out;
}

export const LEGEND = '■ given   ○ happened   ● chosen';

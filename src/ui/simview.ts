// Draws the decision simulation's screens (src/lifesim) inside the illustrated game:
// the stat bars and money in the top bar, the moment with its cards, and the life map.
import { tx } from '../sim';
import { formatMoney } from '../lifesim/engine.ts';
import type { Change, DecisionType, MarkKind, StatKey, Status, View } from '../lifesim/types.ts';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const STATS: StatKey[] = ['health', 'bonds', 'knowledge', 'joy'];
const statName = (k: StatKey | 'money' | 'income'): string =>
  ({
    health: tx('Health', 'สุขภาพ'),
    bonds: tx('Bonds', 'สายสัมพันธ์'),
    knowledge: tx('Knowledge', 'ความรู้'),
    joy: tx('Joy', 'ความสุข'),
    money: tx('Money', 'เงิน'),
    income: tx('Pay', 'รายได้'),
  })[k];

const moved = (v: View, key: Change['key']) => v.changes.find((c) => c.key === key);
const arrow = (c: Change | undefined) => (c ? `<em class="mv" aria-label="${c.to > c.from ? tx('up', 'เพิ่มขึ้น') : tx('down', 'ลดลง')}">${c.to > c.from ? '▲' : '▼'}</em>` : '');

/** Four bars from 0 to 10. The tick is the typical level for someone with the same birth, at this age. */
export function statBars(v: View): string {
  const st = v.status;
  return STATS.map((k) => {
    const typical = st.typical ? st.typical.stats[k] : null;
    const change = moved(v, k);
    const label = `${statName(k)} ${st.stats[k]} ${tx('of', 'จาก')} 10${typical === null ? '' : tx(`, typical ${typical}`, ` ค่าทั่วไป ${typical}`)}`;
    return `<div class="stat sbar${change ? ' moved' : ''}" title="${esc(label)}"><span>${statName(k)}</span>
      <span class="bar" role="img" aria-label="${esc(label)}"><b style="width:${st.stats[k] * 10}%"></b>${typical === null ? '' : `<i style="left:${typical * 10}%"></i>`}</span>${arrow(change)}</div>`;
  }).join('');
}

/** Savings and yearly income as amounts. */
export function moneyStat(v: View): string {
  const m = v.status.money;
  const saved = m.savings < 0 ? tx(`${formatMoney(-m.savings)} owed`, `เป็นหนี้ ${formatMoney(-m.savings)}`) : tx(`${formatMoney(m.savings)} saved`, `เงินเก็บ ${formatMoney(m.savings)}`);
  const income =
    m.whose === 'you'
      ? tx(`you earn ${formatMoney(m.income)} a year`, `รายได้ของคุณ ${formatMoney(m.income)} ต่อปี`)
      : tx(`household: ${formatMoney(m.income)} a year per person`, `ครัวเรือน: ${formatMoney(m.income)} ต่อคนต่อปี`);
  const typical = v.status.typical ? tx(`Typical savings from this birth: ${formatMoney(v.status.typical.savings)}`, `เงินเก็บทั่วไปของคนที่เกิดแบบเดียวกัน: ${formatMoney(v.status.typical.savings)}`) : '';
  return `<span class="amount" title="${esc(typical)}"><b>${saved}</b>${arrow(moved(v, 'money'))}<small>${income}${arrow(moved(v, 'income'))}</small></span>`;
}

export function peopleRows(st: Status): string {
  const people = st.people.map((p) => {
    const [, name, role] = /^(.*?)(?: \((.*)\))?$/.exec(p)!;
    return `<div class="person"><span>${esc(name)}${role ? `<small>${esc(role)}</small>` : ''}</span></div>`;
  });
  const things = st.things.length ? `<p class="note">${tx('Around you', 'รอบตัวคุณ')}: ${esc(st.things.join(', '))}</p>` : '';
  return people.join('') + things;
}

/** One square per year, coloured by what marked it: given, happened or chosen. */
export function lifeMap(v: View, lifeExpectancy: number): string {
  const kinds = new Map<number, MarkKind>();
  for (const m of v.status.marks) if (m.kind === 'chosen' || !kinds.has(m.age)) kinds.set(m.age, m.kind);
  const lived = v.kind === 'ending' ? Math.max(v.status.age, ...v.status.marks.map((m) => m.age)) : v.status.age;
  let cells = '';
  for (let i = 0; i < 100; i++) {
    const cls = i <= lived ? (kinds.get(i)?.[0] ?? 'y') : '';
    cells += `<i class="${cls}${i === lifeExpectancy ? ' e' : ''}"></i>`;
  }
  return `<div class="map">${cells}</div>`;
}

const KICKER: Record<DecisionType, [string, () => string]> = {
  turning: ['spark', () => tx('A turning point', 'จุดเปลี่ยนของชีวิต')],
  everyday: ['calendar', () => tx('An everyday choice', 'ทางเลือกในชีวิตประจำวัน')],
  event: ['globe', () => tx('Something happens', 'มีบางอย่างเกิดขึ้น')],
  crisis: ['lock', () => tx('A crisis', 'วิกฤต')],
};

function kickerFor(v: View): [string, string] {
  if (v.kind === 'decision' && v.decision) return [KICKER[v.decision.type][0], KICKER[v.decision.type][1]()];
  if (v.kind === 'result') return ['spark', tx('What it changed', 'สิ่งที่เปลี่ยนไป')];
  if (v.kind === 'passage') return ['calendar', tx('The years pass', 'หลายปีผ่านไป')];
  if (v.kind === 'keep') return ['heart', tx('Keep one moment', 'เก็บไว้หนึ่งช่วงเวลา')];
  if (v.kind === 'ending') return ['heart', tx('A life, told', 'เรื่องเล่าของหนึ่งชีวิต')];
  return ['book', v.status.stage.title];
}

function changeChip(c: Change): string {
  const up = c.to > c.from;
  const value = c.key === 'money' || c.key === 'income' ? `${formatMoney(c.from)} → ${formatMoney(c.to)}` : `${c.from} → ${c.to}`;
  return `<span class="chip ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${statName(c.key)} ${value}</span>`;
}

interface Kit {
  icon: (name: string, cls?: string) => string;
  kicker: (icon: string, text: string) => string;
  choiceIcon: (label: string) => string;
}

/** The moment: one title, a few lines, what changed, and the cards. */
export function centerPanel(v: View, openChoice: string | null, kit: Kit): string {
  const [ic, text] = kickerFor(v);
  // Lines keep their order. A marked line starts a list row, and a small line after it explains that row.
  let body = '';
  let inList = false;
  v.lines.forEach((l, i) => {
    const note = l.small && !l.mark && inList;
    if (l.mark || note) {
      if (!inList) body += '<ul class="life simlines">';
      inList = true;
      if (l.mark) body += `<li><span class="mk ${l.mark}"></span><span>${esc(l.text)}`;
      else body += `<small>${esc(l.text)}</small>`;
      const next = v.lines[i + 1];
      if (!(next && next.small && !next.mark)) body += '</span></li>';
      return;
    }
    if (inList) body += '</ul>';
    inList = false;
    body += `<p class="${l.small ? 'aside' : 'moment'}">${esc(l.text)}</p>`;
  });
  if (inList) body += '</ul>';
  const cards = (v.options ?? [])
    .map((o, i) => {
      if (!o.open)
        return `<div class="card shut" aria-disabled="true"><span class="cic">${kit.icon('lock')}</span><span class="ctext"><strong>${esc(o.label)}</strong><span class="why">${tx('Not open to you.', 'ทางนี้ปิดสำหรับคุณ')} ${esc(o.reason ?? '')}</span>${o.source ? `<span class="src"><span>${esc(o.source)}</span></span>` : ''}</span></div>`;
      const open = openChoice === String(i);
      const tags = [...o.tags, ...(o.lasts && !o.tags.some((t) => /lasts/i.test(t)) ? [tx('lasts', 'คงอยู่')] : [])];
      return `<button class="card${open ? ' open' : ''}" data-open="${i}" aria-expanded="${open}"><span class="cic">${kit.icon(kit.choiceIcon(o.label))}</span><span class="ctext"><strong>${esc(o.label)}</strong>
        ${tags.length ? `<span class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</span>` : ''}
        ${open ? `${o.detail.map((d) => `<span class="src">${esc(d)}</span>`).join('')}<span class="choose" data-choice="${i}">${tx('Choose this', 'เลือกทางนี้')}${kit.icon('chevron')}</span>` : ''}</span>${open ? '' : kit.icon('chevron', 'ic chev')}</button>`;
    })
    .join('');
  return `${kit.kicker(ic, esc(text))}
    <h1 class="title">${esc(v.title)}</h1>
    ${body}
    ${v.changes.length ? `<p class="chips">${v.changes.map(changeChip).join('')}</p>` : ''}
    ${cards ? `<div class="cards${openChoice ? ' dim' : ''}">${cards}</div>` : ''}`;
}

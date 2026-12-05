// The birth draw ("กำลังกำหนดที่เกิด") and the birth record that follows it.
// Every number shown comes from src/data/world.json (UN WPP 2024, World Bank WDI); nothing is invented here.
import { getLang, tx, type Life } from '../sim';
import { incomeOfFifth, isEstimated, real, WORLD, type WorldCountry } from '../sim/realdata';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const nameOf = (c: WorldCountry) => (getLang() === 'th' ? c.nameTh : c.name);
const pct = (w: number) => (w * 100 >= 1 ? (w * 100).toFixed(1) : (w * 100).toFixed(2));

// Picks a country by its real share of the world's births. Visual only: the life's own country is drawn by the sim.
function weighted(): WorldCountry {
  let r = Math.random() * WORLD.countries.reduce((s, c) => s + c.w, 0);
  for (const c of WORLD.countries) if ((r -= c.w) <= 0) return c;
  return WORLD.countries[WORLD.countries.length - 1];
}

export function revealMarkup(): string {
  return `<section class="reveal" aria-live="polite">
    <p class="kicker">${tx('Deciding where you are born', 'กำลังกำหนดที่เกิด')}</p>
    <p class="reveal-name" id="revealName">&nbsp;</p>
    <p class="reveal-odds" id="revealOdds">&nbsp;</p>
  </section>`;
}

/** Cycles weighted country names, slowing down, and lands on the life's real country. Resolves when done. */
export function runReveal(life: Life, reduced: boolean): Promise<void> {
  const nameEl = document.getElementById('revealName')!;
  const oddsEl = document.getElementById('revealOdds')!;
  const show = (c: WorldCountry) => {
    nameEl.textContent = nameOf(c);
    oddsEl.textContent = tx(`Chance ${pct(c.w)}%`, `โอกาส ${pct(c.w)}%`);
  };
  const target = real(life.country.iso3);
  if (reduced) {
    show(target);
    return new Promise((done) => setTimeout(done, 900));
  }
  return new Promise((done) => {
    let delay = 60;
    const tick = () => {
      if (!nameEl.isConnected) return done();
      if (delay > 320) {
        show(target);
        nameEl.classList.add('landed');
        return setTimeout(done, 1300);
      }
      show(weighted());
      delay *= 1.13;
      setTimeout(tick, delay);
    };
    tick();
  });
}

function under5(c: WorldCountry, sex: 'F' | 'M'): number {
  const [q0, q1] = c[sex].qx;
  return 1 - (1 - q0) * (1 - q1);
}

function recordNo(life: Life): string {
  let h = 0;
  for (const ch of life.seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `${life.country.iso3}-${life.bornYear}-${String(h % 10_000_000).padStart(7, '0')}`;
}

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_TH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

/** The birth record card. `scene` is the pixel canvas markup to show beside it. */
export function birthRecord(life: Life, scene: string): string {
  const c = real(life.country.iso3);
  const sx = life.sex === 'female' ? 'F' : 'M';
  const month = parseInt(recordNo(life).slice(-2), 10) % 12;
  const city = life.setting === 'city';
  const dots = '●'.repeat(life.wealth) + '○'.repeat(5 - life.wealth);
  const band = `${(life.wealth - 1) * 20}–${life.wealth * 20}%`;
  const mother = life.cast.find((p) => p.role === 'mother');
  const father = life.cast.find((p) => p.role === 'father');
  const parents = [
    mother ? tx(`mother ${-mother.offset}`, `แม่ อายุ ${-mother.offset} ปี`) : '',
    father ? tx(`father ${-father.offset}`, `พ่อ อายุ ${-father.offset} ปี`) : '',
  ].filter(Boolean).join(' · ');
  const field = (k: string, v: string, src = '') =>
    `<div class="rf"><dt>${k}</dt><dd${src ? ` class="fact" title="${esc(src)}"` : ''}>${v}</dd></div>`;
  const WPP = 'UN World Population Prospects 2024';
  const WDI = 'World Bank World Development Indicators';
  const est = (f: string) => (isEstimated(c.iso3, f) ? ` <span class="est">${tx('(estimated)', '(ค่าประมาณ)')}</span>` : '');
  return `<article class="record">
    <header><h2>${tx('Birth record', 'การแจ้งเกิด')}</h2><span>No. ${recordNo(life)}</span></header>
    <div class="record-body">
      <p class="kicker">${tx('Name', 'ชื่อ')}</p>
      <h1>${esc(life.given)} ${esc(life.family)}</h1>
      <p class="record-lede">${tx(
        `${MONTHS_EN[month]} ${life.bornYear}. You are born a ${life.sex === 'female' ? 'girl' : 'boy'} into a family in the ${band} income band, in ${city ? 'a city' : 'the countryside'} in ${esc(c.name)}.`,
        `เดือน${MONTHS_TH[month]} ปี ${life.bornYear} คุณเกิดเป็นเด็ก${life.sex === 'female' ? 'ผู้หญิง' : 'ผู้ชาย'}ในครอบครัวกลุ่มรายได้ ${band} ${city ? 'ในเมืองแห่งหนึ่งของ' : 'ในชนบทของ'}${esc(c.nameTh)}`,
      )}</p>
      <div class="record-grid">
        <dl>
          ${field(tx('Sex', 'เพศ'), life.sex === 'female' ? tx('Female', 'หญิง') : tx('Male', 'ชาย'))}
          ${field(tx('Country or territory', 'ประเทศหรือดินแดนที่เกิด'), esc(nameOf(c)))}
          ${field(tx('Place of birth', 'สถานที่เกิด'), city ? tx('City', 'เมือง') : tx('Countryside', 'ชนบท'))}
          ${field(tx('Family wealth', 'ฐานะครอบครัว'), `<span class="dots">${dots}</span> ${tx(`fifth ${life.wealth} of 5`, `กลุ่มที่ ${life.wealth} จาก 5`)}`)}
          ${parents ? field(tx('Parents', 'อายุพ่อแม่'), parents) : ''}
          ${field(tx('Chance of being born here', 'โอกาสเกิดที่นี่'), `${pct(c.w)}%`, WPP)}
          ${field(tx('Life expectancy', 'อายุคาดเฉลี่ย'), tx(`${c[sx].e0.toFixed(1)} years`, `${c[sx].e0.toFixed(1)} ปี`), WPP)}
          ${field(tx('Chance of dying before 5', 'โอกาสเสียชีวิตก่อนอายุ 5 ปี'), `${(under5(c, sx) * 100).toFixed(1)}%`, WPP)}
          ${field(tx('GDP per person (PPP)', 'GDP ต่อหัว (PPP)'), `US$${c.gdp.toLocaleString('en-US')}${est('gdp')}`, WDI)}
          ${field(tx('GDP per person in your fifth', 'GDP ต่อหัวในกลุ่มรายได้ของคุณ'), `US$${incomeOfFifth(c.iso3, life.wealth).toLocaleString('en-US')}${est('quint')}`, `${WDI}: GDP per person (PPP) scaled by the income share of this fifth`)}
        </dl>
        <div class="record-scene">${scene}</div>
      </div>
    </div>
  </article>`;
}

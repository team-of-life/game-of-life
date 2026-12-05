import './style.css';
import {
  choose,
  COUNTRIES,
  describeBirth,
  ending,
  isOver,
  keep,
  createLife,
  normalizeSeed,
  viewStage,
  setLang,
  STAGES,
  getLang,
  tx,
  type Lang,
  type Life,
  type Memory,
  type Person,
  type StageView,
} from '../sim';
import { paintScene, sceneDuration } from './pixel/lifesim.js';
import { choiceScene, regionFor, stageScene, type Region, type SceneKey } from './pixel/direct';
import WORLD from '../../data/game/index.json';
import { birthRecord, revealMarkup, runReveal } from './birth';
import { real, REAL_SOURCES } from '../sim/realdata';

type Screen =
  | { kind: 'start' }
  | { kind: 'reveal' }
  | { kind: 'birth' }
  | { kind: 'stage'; view: StageView }
  | { kind: 'keep'; view: StageView; outcome: string; offered: Memory[] }
  | { kind: 'end' };

const app = document.getElementById('app')!;
let life: Life | null = null;
let screen: Screen = { kind: 'start' };
let openChoice: string | null = null;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// ── Pixel scenes ──────────────────────────────────────────────
// Thibault's v3 scene engine (#design-elements): 16 scenes x 7 regions, each plays once then rests on its last frame.
function sceneFor(): SceneKey {
  const l = life!;
  if (screen.kind === 'stage') return stageScene(l, screen.view.scene.id, screen.view.stage.id);
  if (screen.kind === 'keep') {
    const h = l.history[l.history.length - 1];
    return h ? choiceScene(l, screen.view.scene.id, h.choiceId) : stageScene(l, screen.view.scene.id, screen.view.stage.id);
  }
  return 'family_home';
}

// A scene keeps its start time across re-renders, so opening a card does not restart it. Clicking it replays.
let playing = { id: '', t0: 0 };
const HOLD = 1.5;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastFrame = 0;
function paint(ms: number) {
  if (ms - lastFrame > 80 || reduced) {
    lastFrame = ms;
    document.querySelectorAll<HTMLCanvasElement>('canvas.pixel').forEach((c) => {
      const ctx = c.getContext('2d')!;
      if (c.dataset.cycle) {
        const slot = 7000;
        const i = Math.floor(ms / slot) % HERO.length;
        const cap = document.getElementById('heroCap');
        if (cap && cap.dataset.i !== String(i)) { cap.dataset.i = String(i); cap.textContent = HERO[i][2](); }
        const [key, region] = HERO[i];
        return paintScene(ctx, key, region, reduced ? sceneDuration(key) : Math.min((ms % slot) / 1000, sceneDuration(key)));
      }
      const key = c.dataset.scene as SceneKey, region = c.dataset.theme as Region;
      const id = `${key}|${region}|${c.dataset.moment}`;
      if (playing.id !== id) playing = { id, t0: ms };
      const t = reduced ? sceneDuration(key) : (ms - playing.t0) / 1000;
      if (c.dataset.done === id && t > sceneDuration(key) + HOLD) return;
      paintScene(ctx, key, region, Math.min(t, sceneDuration(key)));
      if (t > sceneDuration(key) + HOLD) c.dataset.done = id;
    });
    const counter = document.getElementById('bornCount');
    if (counter) counter.textContent = Math.floor(((performance.now() - opened) / 1000) * BIRTHS_PER_SEC).toLocaleString();
  }
  if (!reduced) requestAnimationFrame(paint);
}

// ── Pieces ────────────────────────────────────────────────────
const fifth = (w: number) => tx(`${['1st', '2nd', '3rd', '4th', '5th'][w - 1]} fifth of 5`, `กลุ่มที่ ${w} จาก 5`);

function marks(l: Life): { at: number; kind: 'given' | 'happened' | 'chosen' }[] {
  const out: { at: number; kind: 'given' | 'happened' | 'chosen' }[] = [{ at: 0, kind: 'given' }];
  for (const h of l.history) {
    if (h.event) out.push({ at: Math.max(1, h.age - 2), kind: 'happened' });
    out.push({ at: h.age, kind: 'chosen' });
  }
  return out;
}

// ── Icons (24px line icons, currentColor) ────────────────────
const ICON: Record<string, string> = {
  sprout: '<path d="M12 21v-9"/><path d="M12 12C12 7 8.5 4 4 4c0 5 3.5 8 8 8Z"/><path d="M12 12c0-4 3-7 8-7 0 4.5-3 7-8 7Z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  coin: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>',
  bag: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
  heart: '<path d="M12 20s-8-4.9-8-10.3A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8 2.7C20 15.1 12 20 12 20Z"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c3 .1 5 2.4 5 5.8"/>',
  plane: '<path d="M2 16l20-8-6 13-3-6Z"/><path d="m13 15 9-7"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  book: '<path d="M3 5c3-1.3 6-1.3 9 0v15c-3-1.3-6-1.3-9 0Z"/><path d="M21 5c-3-1.3-6-1.3-9 0v15c3-1.3 6-1.3 9 0Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
};
const icon = (name: string, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name] ?? ICON.spark}</svg>`;

/** Picks an icon for a choice from words in its id. Purely decorative. */
function choiceIcon(id: string): string {
  const rules: [RegExp, string][] = [
    [/school|enrol|universit|continue|study|write|first-word|name|lamp/, 'cap'],
    [/work|job|money|own|offer|shop|pension|retire|lottery|draw/, 'bag'],
    [/abroad|city|leave|long-way|move|usa|thailand|china|india|brazil|nigeria|pakistan|indonesia|visit/, 'plane'],
    [/family|children|care|parent|help|keep|hold|gift|lean/, 'heart'],
    [/friend|festival|play|song|volunteer|show|telling/, 'people'],
    [/home|stay|quiet|wait|chores|hide|food/, 'home'],
    [/doctor|fever/, 'spark'],
  ];
  return rules.find(([re]) => re.test(id))?.[1] ?? 'spark';
}

function brand(): string {
  return `<button class="mark" data-act="home" aria-label="${tx('Back to start', 'กลับหน้าแรก')}">${icon('sprout', 'ic logo')}<span>ONE LIFE</span></button>
    <span class="tagline">${tx('A Pixel Life Simulator', 'เกมจำลองชีวิตแบบพิกเซล')}</span>`;
}

function meter(n: number, of = 5): string {
  return `<span class="meter" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
}

function topBar(age: number, _nextAge: number | null): string {
  const l = life!;
  const school = l.flags.includes('university') ? tx('University', 'มหาวิทยาลัย') : l.flags.includes('secondary') ? tx('Upper school', 'มัธยมปลาย') : age < 6 ? tx('Not yet', 'ยังไม่เข้าเรียน') : tx('Primary', 'ประถม');
  const schoolLevel = l.flags.includes('university') ? 5 : l.flags.includes('secondary') ? 4 : age < 6 ? 0 : 2;
  const close = l.cast.filter((p) => p.present && age - p.offset >= 0 && age - p.offset <= 90).length;
  return `<header class="top">${brand()}<span class="grow"></span>${langSwitch()}</header>
  <div class="status">
    <div class="who"><span class="avatar ${l.sex}" aria-hidden="true">${esc(l.given.slice(0, 1))}</span>
      <span class="age">${tx('Age', 'อายุ')} <b>${age}</b></span><span class="dot">·</span>
      <span class="loc">${icon('pin')}${stagePlace()}</span><span class="yr">${l.bornYear + age}</span></div>
    <div class="stat">${icon('coin', 'ic gold')}<span>${tx('Family wealth', 'ฐานะ')}</span>${meter(l.wealth)}</div>
    <div class="stat">${icon('cap', 'ic teal')}<span>${school}</span>${meter(schoolLevel)}</div>
    <div class="stat">${icon('people', 'ic teal')}<span>${tx('People close', 'คนใกล้ตัว')}</span>${meter(Math.min(5, close))}</div>
  </div>`;
}

/** The life course as stage milestones: lived, now, still ahead, or never reached. */
function timeline(): string {
  const l = life!;
  const done = new Set(l.history.map((h) => h.stage));
  const now = screen.kind === 'stage' || screen.kind === 'keep' ? screen.view.stage.id : null;
  const over = screen.kind === 'end';
  const nodes = STAGES.map((st) => {
    const h = l.history.find((x) => x.stage === st.id);
    const state = st.id === now ? 'now' : done.has(st.id) ? 'done' : over ? 'never' : 'ahead';
    const ageLbl = h ? h.age : st.id === now && screen.kind === 'stage' ? screen.view.age : st.from;
    return `<li class="${state}"><span class="node"></span><b>${tx('Age', 'อายุ')} ${ageLbl}${h || st.id === now ? '' : '+'}</b><span class="lbl">${esc(st.title)}</span></li>`;
  }).join('');
  return `<section class="timeline" aria-label="${tx('Life timeline', 'เส้นทางชีวิต')}"><h2>${icon('calendar')}${tx('Life Timeline', 'เส้นทางชีวิต')}</h2><ol>${nodes}</ol></section>`;
}

function footer(): string {
  return `<footer class="foot"><span>${icon('chart')}${tx('Real data: UN WPP 2024, World Bank, WHO', 'ข้อมูลจริง: UN WPP 2024, ธนาคารโลก, WHO')}</span><span>${icon('book')}${tx('Pixel scenes by thibault', 'ฉากพิกเซลโดย thibault')}</span></footer>`;
}

function langSwitch(): string {
  const L = getLang();
  return `<div class="lang" role="group" aria-label="ภาษา / Language"><button data-lang="th" aria-pressed="${L === 'th'}">ไทย</button><button data-lang="en" aria-pressed="${L === 'en'}">EN</button></div>`;
}

function identityPanel(age: number): string {
  const l = life!;
  const school = l.flags.includes('university') ? tx('University', 'มหาวิทยาลัย') : l.flags.includes('secondary') ? tx('Upper school', 'มัธยมปลาย') : age < 6 ? tx('Not yet', 'ยังไม่เข้าเรียน') : tx('Primary', 'ประถม');
  const lives = { home: l.setting === 'city' ? tx('A city', 'ในเมือง') : tx('The countryside', 'ชนบท'), city: tx('The city', 'ย้ายเข้าเมือง'), abroad: tx('Abroad', 'ต่างประเทศ') }[l.place];
  return `<div class="panel">
    <h2>${esc(l.given)} ${esc(l.family)}</h2>
    <dl class="rows">
      <dt>${tx('Born', 'เกิด')}</dt><dd>${esc(l.country.name)}, ${l.bornYear}</dd>
      <dt>${tx('Sex', 'เพศ')}</dt><dd>${l.sex === 'female' ? tx('Female', 'หญิง') : tx('Male', 'ชาย')}</dd>
      <dt>${tx('Lives', 'อาศัยอยู่')}</dt><dd>${lives}</dd>
      <dt>${tx('Family', 'ฐานะครอบครัว')}</dt><dd>${fifth(l.wealth)}</dd>
      <dt>${tx('School', 'การศึกษา')}</dt><dd>${school}</dd>
    </dl>
  </div>`;
}

function countryPanel(): string {
  const l = life!;
  const s = l.country.society;
  const fact = (v: string, src: string) => `<span class="fact" title="${esc(src)}">${v}</span>`;
  return `<div class="panel">
    <h2>${tx(`${l.country.name} today`, `${l.country.name}วันนี้`)}</h2>
    <dl class="rows">
      <dt>${tx('Life expectancy', 'อายุคาดเฉลี่ย')}</dt><dd>${fact(String(s.lifeExpectancy.value), s.lifeExpectancy.source)}</dd>
      <dt>${tx('Children per woman', 'ลูกต่อผู้หญิงหนึ่งคน')}</dt><dd>${fact(String(s.childrenPerWoman.value), s.childrenPerWoman.source)}</dd>
      <dt>${tx('Living in cities', 'อยู่ในเมือง')}</dt><dd>${s.urbanShare}%</dd>
      <dt>${tx('Women in the labour force', 'ผู้หญิงในกำลังแรงงาน')}</dt><dd>${fact(`${s.womenInPaidWork.value}%`, s.womenInPaidWork.source)}</dd>
      <dt>${tx('Income per person (PPP)', 'รายได้ต่อหัว (PPP)')}</dt><dd>${fact(`$${real(l.country.iso3).gdp.toLocaleString()}`, `${REAL_SOURCES.wdi}, ${real(l.country.iso3).year}`)}</dd>
      <dt>${tx(`Expected years (${l.sex === 'female' ? 'women' : 'men'})`, `อายุคาดเฉลี่ย (${l.sex === 'female' ? 'หญิง' : 'ชาย'})`)}</dt><dd>${fact(real(l.country.iso3)[l.sex === 'female' ? 'F' : 'M'].e0.toFixed(1), 'UN World Population Prospects 2024')}</dd>
    </dl>
    <p class="note">${tx('Real data, reference year 2023. Hover a teal number for its source.', 'ข้อมูลจริง ปีอ้างอิง 2023 ชี้ที่ตัวเลขสีเขียวเพื่อดูแหล่งที่มา')}</p>
  </div>`;
}

function roleWord(p: Person): string {
  if (p.role === 'sibling') return p.offset < 0 ? tx('Older sibling', 'พี่') : tx('Younger sibling', 'น้อง');
  return { mother: tx('Mother', 'แม่'), father: tx('Father', 'พ่อ'), grandmother: tx('Grandmother', 'ยาย'), friend: tx('Friend', 'เพื่อน'), sibling: '' }[p.role];
}

function peoplePanel(age: number): string {
  const l = life!;
  const rows = l.cast
    .filter((p) => p.present && !(p.role === 'grandmother' && age > 20) && age - p.offset <= 90 && age - p.offset >= 0)
    .map((p) => `<div class="person"><span>${esc(p.name)}<small>${roleWord(p)}, ${age - p.offset}</small></span></div>`)
    .join('');
  return `<div class="panel"><h2>${tx('Family and friends', 'ครอบครัวและคนใกล้ตัว')}</h2>${rows || `<p class="note">${tx('No one close by.', 'ไม่มีใครอยู่ใกล้')}</p>`}</div>`;
}

function mapPanel(age: number, final = false): string {
  const l = life!;
  const m = new Map(marks(l).map((x) => [x.at, x.kind[0]]));
  const le = l.country.society.lifeExpectancy.value;
  let cells = '';
  for (let i = 0; i < 100; i++) {
    const cls = i < age || (final && i < l.deathAge) ? (m.get(i) ?? 'y') : '';
    cells += `<i class="${cls}${i === le ? ' e' : ''}"></i>`;
  }
  return `<div class="panel"><h2>${tx('Life map', 'แผนที่ชีวิต')}</h2><div class="map">${cells}</div>
    <div class="key"><span class="kg">${tx('given', 'ติดตัวมา')}</span><span class="kh">${tx('happened', 'เกิดขึ้นกับเรา')}</span><span class="kc">${tx('chosen', 'เราเลือกเอง')}</span></div>
    <p class="note">${tx(`One square is one year. The dashed square is the life expectancy in ${l.country.name}.`, `1 ช่องคือ 1 ปี ช่องเส้นประคืออายุคาดเฉลี่ยใน${l.country.name}`)}</p></div>`;
}

function stagePlace(): string {
  const l = life!;
  return l.place === 'abroad' ? tx('Abroad', 'ต่างประเทศ') : `${esc(l.country.name)}, ${l.setting === 'city' && l.place === 'home' ? tx('city', 'เมือง') : l.place === 'city' ? tx('city', 'เมือง') : tx('countryside', 'ชนบท')}`;
}

function sceneBox(caption: string): string {
  return `<div class="stage"><canvas class="pixel" width="320" height="200" data-scene="${sceneFor()}" data-theme="${regionFor(life!)}" data-moment="${life!.history.length}-${screen.kind}" title="${tx('Click to replay', 'คลิกเพื่อเล่นอีกครั้ง')}"></canvas>
    <div class="where"><span>${stagePlace()}</span><span>${esc(caption)}</span></div></div>`;
}

function layout(age: number, nextAge: number | null, caption: string, center: string, final = false): string {
  return `${topBar(age, nextAge)}
  <div class="play">
    <div class="scene-col">${sceneBox(caption)}</div>
    <div class="event-col"><div class="eventpanel">${center}</div></div>
  </div>
  ${timeline()}
  <div class="belt">${identityPanel(age)}${countryPanel()}${final ? '' : peoplePanel(age)}${mapPanel(age, final)}</div>
  ${footer()}`;
}

function statValue(st: { value: number }): string {
  const soc = life!.country.society;
  return st === soc.childrenPerWoman || st === soc.lifeExpectancy ? String(st.value) : `${st.value}%`;
}

// ── Screens ───────────────────────────────────────────────────
const opened = performance.now();
const WORLD_BIRTHS = real('THA').births / real('THA').w;
const BIRTHS_PER_SEC = WORLD_BIRTHS / (365.25 * 24 * 3600);
const HERO: [SceneKey, Region, () => string][] = [
  ['work_farm', 'wa', () => tx('A farm in West Africa', 'ไร่ในแอฟริกาตะวันตก')],
  ['work_shop', 'sea', () => tx('A market stall in Southeast Asia', 'แผงตลาดในเอเชียตะวันออกเฉียงใต้')],
  ['study_class', 'cn', () => tx('A classroom in China', 'ห้องเรียนในจีน')],
  ['work_drive', 'na', () => tx('A taxi in North America', 'แท็กซี่ในอเมริกาเหนือ')],
  ['work_cook', 'ee', () => tx('A kitchen in Eastern Europe', 'ครัวในยุโรปตะวันออก')],
  ['work_build', 'ru', () => tx('A building site in Russia', 'ไซต์ก่อสร้างในรัสเซีย')],
  ['work_fish', 'ne', () => tx('A fishing boat in Northern Europe', 'เรือประมงในยุโรปเหนือ')],
];
const NAME_TH: Record<string, string> = {
  India: 'อินเดีย', China: 'จีน', Nigeria: 'ไนจีเรีย', Pakistan: 'ปากีสถาน', Indonesia: 'อินโดนีเซีย',
  'Democratic Republic of the Congo': 'สาธารณรัฐประชาธิปไตยคองโก', Ethiopia: 'เอธิโอเปีย', 'United States of America': 'สหรัฐอเมริกา',
  Bangladesh: 'บังกลาเทศ', Brazil: 'บราซิล',
};

function renderStart(): string {
  const world = [...(WORLD as { name: string; birth_weight: number }[])].sort((a, b) => b.birth_weight - a.birth_weight);
  const top = world.slice(0, 9);
  const rest = 1 - top.reduce((s, c) => s + c.birth_weight, 0);
  const max = top[0].birth_weight;
  const row = (name: string, w: number, scale: number) =>
    `<li><span>${esc(name)}</span><i><b style="width:${(w / scale) * 100}%"></b></i><em>${(w * 100).toFixed(1)}%</em></li>`;
  const rows = top.map((c) => row(getLang() === 'th' ? NAME_TH[c.name] ?? c.name : c.name.replace(' of America', ''), c.birth_weight, max)).join('') +
    row(tx(`The other ${world.length - 9} countries`, `อีก ${world.length - 9} ประเทศ`), rest, rest);
  return `<header class="top">${brand()}<span class="grow"></span>${langSwitch()}</header>
  <section class="landing">
    <div class="pitch">
      ${kicker('globe', tx('1 in 8 billion', '1 ใน 8 พันล้าน'))}
      <p class="meta">${tx('Free beta. Built on real statistics from the UN, World Bank and WHO. About 8 minutes per life.', 'รุ่นทดลองฟรี อิงสถิติจริงจาก UN ธนาคารโลก และ WHO เล่นชีวิตละราว 8 นาที')}</p>
      <h1 class="big">${tx('One<br>Life', 'หนึ่ง<br>ชีวิต')}</h1>
      <p class="lede">${tx('Right now, about four babies are born every second. You will be one of them, and live the only life you get, to its end. Where you are born, and to whom, you do not choose. Neither did anyone.', 'ในขณะนี้มีทารกเกิดราววินาทีละสี่คน คุณจะเป็นหนึ่งในนั้น และใช้ชีวิตเดียวที่มีไปจนถึงที่สุด จะเกิดที่ไหน เป็นลูกของใคร คุณเลือกไม่ได้ ไม่มีใครเคยเลือกได้')}</p>
      <div class="count"><b id="bornCount">0</b><span>${tx('babies born since you opened this page', 'ทารกที่เกิดตั้งแต่คุณเปิดหน้านี้')}</span></div>
      <div class="actions">
        <button class="begin" data-act="born">${icon('sprout')}${tx('Be born', 'เกิด')}</button>
        <button class="ghost" data-act="demo">${icon('replay')}${tx('Try a demo life', 'ลองชีวิตตัวอย่าง')}</button>
      </div>
      <ol class="how">
        <li><b>${tx('Born by the odds', 'เกิดตามโอกาสจริง')}</b>${tx('Your country, family and health are drawn from real birth and survival data.', 'ประเทศ ครอบครัว และสุขภาพ สุ่มจากข้อมูลการเกิดและการรอดชีวิตจริง')}</li>
        <li><b>${tx('Choose, where you can', 'เลือกเท่าที่เลือกได้')}</b>${tx('About twelve decisions. Some doors are closed, and you see the reason and the number behind it.', 'ตัดสินใจราวสิบสองครั้ง บางประตูปิด และคุณจะเห็นเหตุผลกับตัวเลขที่อยู่เบื้องหลัง')}</li>
        <li><b>${tx('Keep one moment', 'เก็บหนึ่งช่วงเวลา')}</b>${tx('At each stage you keep one memory. At the end, your life is told through only what you kept.', 'แต่ละช่วงชีวิตคุณเก็บได้หนึ่งความทรงจำ ตอนจบชีวิตจะถูกเล่าผ่านสิ่งที่คุณเก็บไว้เท่านั้น')}</li>
      </ol>
    </div>
    <div class="side">
      <div class="stage"><canvas class="pixel" width="320" height="200" data-cycle="1"></canvas>
        <div class="where"><span id="heroCap">${HERO[0][2]()}</span><span>${tx('Scenes change with where you are born', 'ฉากเปลี่ยนตามที่ที่คุณเกิด')}</span></div></div>
      <div class="panel births">
        <h2>${tx('If you were born right now', 'ถ้าคุณเกิดตอนนี้')}</h2>
        <p class="note">${tx(`UN World Population Prospects 2024, based on ${Math.round(WORLD_BIRTHS / 1e6)} million births in 2023.`, `UN World Population Prospects 2024 จากทารกที่เกิดในปี 2023 จำนวน ${Math.round(WORLD_BIRTHS / 1e6)} ล้านคน`)}</p>
        <ul class="bars">${rows}</ul>
        <p class="note">${tx(`Your birthplace is drawn from all ${COUNTRIES.length} countries by these real shares. ${COUNTRIES.filter((c) => c.handWritten).length} have hand-written stories; the rest use their region's.`, `ประเทศเกิดของคุณจะสุ่มจากทั้ง ${COUNTRIES.length} ประเทศตามสัดส่วนจริงนี้ มี ${COUNTRIES.filter((c) => c.handWritten).length} ประเทศที่เขียนเนื้อเรื่องเฉพาะ ที่เหลือใช้เนื้อเรื่องตามภูมิภาค`)}</p>
      </div>
      <form class="seedform" data-act="seed">
        <label for="seed">${tx('Have a life code? Live that life again.', 'มีรหัสชีวิตไหม ใส่เพื่อเล่นชีวิตเดิมอีกครั้ง')}</label>
        <div><input id="seed" name="seed" autocomplete="off" placeholder="DEMO" /><button type="submit" class="ghost">${tx('Go', 'ไป')}</button></div>
      </form>
    </div>
  </section>
  ${footer()}`;
}

function renderBirth(): string {
  const l = life!;
  return `${topBar(0, null)}
  <div class="birth-page">
    ${birthRecord(l, `<canvas class="pixel" width="320" height="200" data-scene="family_home" data-theme="${regionFor(l)}" data-moment="birth"></canvas>`)}
    <p class="aside">${tx('A life is a few choices and a lot of chance. Take your time.', 'ชีวิตหนึ่งมีทางเลือกไม่กี่ครั้ง ที่เหลือคือโชค ค่อยๆ ไป')}</p>
    <div class="actions"><button class="begin" data-act="next">${tx('Begin this life', 'เริ่มชีวิตนี้')}${icon('chevron')}</button><span class="seed">${tx('Seed', 'รหัสชีวิต')} <code>${esc(l.seed)}</code></span></div>
  </div>
  ${footer()}`;
}

const kicker = (ic: string, text: string) => `<span class="kicker-pill">${icon(ic)}${text}</span>`;

function renderStage(view: StageView): string {
  const cards = view.scene.choices
    .map((c) => {
      if (c.locked)
        return `<div class="card shut" aria-disabled="true"><span class="cic">${icon('lock')}</span><span class="ctext"><strong>${esc(c.label)}</strong><span class="why">${tx('Not open to you.', 'ทางนี้ปิดสำหรับคุณ')} ${esc(c.reason ?? '')}</span>${c.why ? `<span class="src">${tx('About', 'ราว')} <b>${statValue(c.why)}</b> ${esc(c.why.what)}. <span>${esc(c.why.source)}</span></span>` : ''}</span></div>`;
      const open = openChoice === c.id;
      return `<button class="card${open ? ' open' : ''}" data-open="${esc(c.id)}" aria-expanded="${open}"><span class="cic">${icon(choiceIcon(c.id))}</span><span class="ctext"><strong>${esc(c.label)}</strong>
        ${open ? `${c.why ? `<span class="src">${tx('About', 'ราว')} <b>${statValue(c.why)}</b> ${esc(c.why.what)}.</span>` : ''}<span class="choose" data-choice="${esc(c.id)}">${tx('Choose this', 'เลือกทางนี้')}${icon('chevron')}</span>` : ''}</span>${open ? '' : icon('chevron', 'ic chev')}</button>`;
    })
    .join('');
  return layout(
    view.age,
    view.age,
    `${view.stage.title}, ${view.year}`,
    `${kicker('book', tx('Current Event', 'เหตุการณ์ตอนนี้'))}
    <h1 class="title">${esc(view.scene.title)}</h1>
    <p class="moment">${esc(view.scene.text)}</p>
    ${view.event ? `<div class="event">${esc(view.event.text)}</div>` : ''}
    <div class="cards${openChoice ? ' dim' : ''}">${cards}</div>
    <div class="interlude">${view.interlude.map((t) => `<p>${esc(t)}</p>`).join('')}</div>`,
  );
}

const KIND = (k: Memory['kind']) => ({ choice: tx('What you did', 'สิ่งที่คุณทำ'), world: tx('What happened', 'สิ่งที่เกิดขึ้น'), person: tx('Someone', 'ใครบางคน'), texture: tx('How it felt', 'บรรยากาศ') })[k];
const KIND_ICON: Record<Memory['kind'], string> = { choice: 'spark', world: 'globe', person: 'heart', texture: 'book' };

function renderKeep(view: StageView, outcome: string, offered: Memory[]): string {
  return layout(
    view.age,
    null,
    `${view.stage.title}, ${view.year}`,
    `${kicker('spark', tx('What happened', 'ผลที่ตามมา'))}
    <p class="result">${esc(outcome)}</p>
    <h2 class="sub">${tx('Keep one moment from these years', 'เก็บไว้หนึ่งช่วงเวลาจากช่วงปีนี้')}</h2>
    <p class="aside">${tx('Only what you keep is told at the end.', 'ตอนจบจะเล่าเฉพาะสิ่งที่คุณเก็บไว้')}</p>
    <div class="memories">${offered.map((m) => `<button class="card memory" data-keep="${esc(m.id)}"><span class="cic">${icon(KIND_ICON[m.kind])}</span><span class="ctext"><span class="kind">${KIND(m.kind)}</span>${esc(m.text)}</span>${icon('chevron', 'ic chev')}</button>`).join('')}</div>`,
  );
}

function renderEnd(): string {
  const l = life!;
  const e = ending(l);
  const le = l.country.society.lifeExpectancy.value;
  const story = [
    `<li><span class="a">0</span><span class="mk given"></span><span>${esc(describeBirth(l))}</span></li>`,
    ...l.history.map(
      (h) =>
        `<li class="${h.kept ? 'kept' : ''}"><span class="a">${h.age}</span><span class="mk chosen"></span><span>${esc(h.kept?.text ?? h.outcome)}${h.kept ? `<em>${tx('The moment you kept.', 'ช่วงเวลาที่คุณเก็บไว้')}</em>` : ''}</span></li>`,
    ),
    `<li><span class="a">${e.age}</span><span class="mk happened"></span><span>${esc(e.lines[1] ?? '')} ${esc(e.lines[2] ?? '')}</span></li>`,
  ].join('');
  return layout(
    e.age,
    null,
    tx(`At the end, ${e.year}`, `บั้นปลาย ปี ${e.year}`),
    `${kicker('heart', tx('A life, told', 'เรื่องเล่าของหนึ่งชีวิต'))}
    <h1 class="title">${esc(e.shape)}</h1>
    <p class="aside">${tx(`${l.given} lived ${e.age} years. Life expectancy at birth was about ${le}.`, `${l.given} มีชีวิตอยู่ ${e.age} ปี อายุคาดเฉลี่ยตอนเกิดอยู่ที่ราว ${le} ปี`)}</p>
    <ul class="life">${story}</ul>
    <h2 class="sub">${tx('Remembered by', 'คนที่ยังจำได้')}</h2>
    <p class="plain">${esc(e.rememberedBy.join(', '))}</p>
    <h2 class="sub">${tx('Born the same second', 'คนที่เกิดวินาทีเดียวกัน')}</h2>
    <div class="others">${e.sameSecond.map((o) => `<div class="other"><b>${esc(o.name)}, ${esc(o.country)}</b>${esc(o.line)}</div>`).join('')}</div>
    <div class="actions">
      <button class="begin" data-act="born">${icon('spark')}${tx('Be born again', 'เกิดใหม่อีกครั้ง')}</button>
      <button class="ghost" data-act="replay">${icon('replay')}${tx('Same birth, other choices', 'เกิดแบบเดิม เลือกทางใหม่')}</button>
    </div>
    <p class="sources">${e.sources.map(esc).join(' ')}</p>`,
    true,
  );
}

function render() {
  const s = screen;
  app.innerHTML =
    s.kind === 'start' ? renderStart() : s.kind === 'reveal' ? `<header class="top">${brand()}<span class="grow"></span>${langSwitch()}</header>${revealMarkup()}` : s.kind === 'birth' ? renderBirth() : s.kind === 'stage' ? renderStage(s.view) : s.kind === 'keep' ? renderKeep(s.view, s.outcome, s.offered) : renderEnd();
  document.body.dataset.screen = s.kind;
  document.documentElement.lang = getLang();
  if (reduced) paint(0);
}

// ── Flow ──────────────────────────────────────────────────────
function randomSeed(): string {
  const words = ['DAWN', 'RIVER', 'SALT', 'EMBER', 'MOSS', 'TIDE', 'CEDAR', 'LANTERN', 'HARBOR', 'MILLET'];
  return `${words[Math.floor(Math.random() * words.length)]}-${Math.floor(Math.random() * 900 + 100)}`;
}

function start(seed: string) {
  life = createLife(seed);
  const url = new URL(location.href);
  url.searchParams.set('seed', life.seed);
  history.replaceState(null, '', url);
  screen = { kind: 'reveal' };
  render();
  scrollTo(0, 0);
  const born = life;
  void runReveal(born, reduced).then(() => {
    if (life !== born || screen.kind !== 'reveal') return;
    screen = { kind: 'birth' };
    render();
  });
}

function next() {
  if (!life) return;
  const view = viewStage(life);
  if (!view && !isOver(life)) throw new Error('Life stalled before its end');
  screen = view ? { kind: 'stage', view } : { kind: 'end' };
  openChoice = null;
  render();
  scrollTo(0, 0);
}

/** Rebuilds the current life in the new language. The sim is deterministic, so replaying the same choices gives the same life. */
function relocalize() {
  if (!life) return render();
  const old = life;
  let l = createLife(old.seed);
  let last: { outcome: string; offered: Memory[] } | null = null;
  for (const h of old.history) {
    const r = choose(l, h.choiceId);
    l = r.life;
    last = { outcome: r.outcome, offered: r.offered };
    if (h.kept) l = keep(l, h.kept.id);
  }
  life = l;
  if (screen.kind === 'stage') screen = { kind: 'stage', view: viewStage(l)! };
  else if (screen.kind === 'keep' && last) {
    const before = createLife(old.seed);
    let b = before;
    for (const h of old.history.slice(0, -1)) b = keep(choose(b, h.choiceId).life, h.kept!.id);
    screen = { kind: 'keep', view: viewStage(b)!, outcome: last.outcome, offered: last.offered };
  }
  render();
}

app.addEventListener('click', (ev) => {
  const target = ev.target as HTMLElement;
  const langBtn = target.closest<HTMLButtonElement>('[data-lang]');
  if (langBtn) {
    setLang(langBtn.dataset.lang as Lang);
    localStorage.setItem('lang', getLang());
    return relocalize();
  }
  const chooseBtn = target.closest<HTMLElement>('[data-choice]');
  if (chooseBtn && screen.kind === 'stage' && life) {
    const r = choose(life, chooseBtn.dataset.choice!);
    life = r.life;
    screen = { kind: 'keep', view: screen.view, outcome: r.outcome, offered: r.offered };
    render();
    return;
  }
  if (target.matches('canvas.pixel:not([data-cycle])')) { playing = { id: '', t0: 0 }; delete target.dataset.done; return; }
  const card = target.closest<HTMLElement>('[data-open]');
  if (card) {
    openChoice = openChoice === card.dataset.open ? null : card.dataset.open!;
    return render();
  }
  const el = target.closest<HTMLButtonElement>('button');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'born') return start(randomSeed());
  if (act === 'demo') return start('DEMO');
  if (act === 'replay' && life) return start(life.seed);
  if (act === 'next') return next();
  if (act === 'home') {
    screen = { kind: 'start' };
    history.replaceState(null, '', location.pathname);
    return render();
  }
  if (el.dataset.keep && life) {
    life = keep(life, el.dataset.keep);
    return next();
  }
});

app.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const input = (ev.target as HTMLFormElement).elements.namedItem('seed') as HTMLInputElement;
  start(input.value || randomSeed());
});

const params = new URLSearchParams(location.search);
const wanted = params.get('lang') ?? localStorage.getItem('lang') ?? (navigator.language.startsWith('th') ? 'th' : 'en');
setLang(wanted === 'th' ? 'th' : 'en');
const initial = params.get('seed');
if (initial) start(normalizeSeed(initial));
else render();
if (!reduced) requestAnimationFrame(paint);
else setInterval(() => paint(performance.now()), 1000);

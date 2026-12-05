import './style.css';
import { COUNTRIES, createLife, normalizeSeed, setLang, getLang, tx, type Lang, type Life } from '../sim';
import { Session } from '../lifesim/engine.ts';
import { STAGES } from '../lifesim/tuning.ts';
import type { View } from '../lifesim/types.ts';
import { centerPanel, lifeMap, moneyStat, peopleRows, statBars } from './simview';
import { paintScene, sceneDuration } from './pixel/lifesim.js';
import { regionFor, simScene, type Region, type SceneKey } from './pixel/direct';
import WORLD from '../../data/game/index.json';
import { birthRecord, revealMarkup, runReveal } from './birth';
import { real, REAL_SOURCES } from '../sim/realdata';

/** `live`: the years run on the clock up to the age of the view the session has already moved to. */
type Screen = { kind: 'start' } | { kind: 'reveal' } | { kind: 'birth' } | { kind: 'sim' } | { kind: 'live'; from: number; to: number };

const app = document.getElementById('app')!;
let life: Life | null = null;
let screen: Screen = { kind: 'start' };
let openChoice: string | null = null;
/** The decision simulation (src/lifesim) that plays this life. `life` holds the birth it was given. */
let session: Session | null = null;
/** The last decision and the card chosen, so the scene can show what the player just did. */
let lastMoment = { decision: '', label: '' };
const view = (): View | null => session?.view ?? null;
const abroad = () => /^abroad/.test(view()?.status.where ?? '');
const sceneLife = (): Life => ({ ...life!, place: abroad() ? 'abroad' : 'home' });

// ── Game clock ────────────────────────────────────────────────
// Age runs on its own between moments. At 1× a year of life takes SEC_PER_YEAR seconds.
// When the clock reaches a decision it stops and the decision pops up.
const SEC_PER_YEAR = 2.5;
const SPEEDS = [1, 2, 4, 8, 16] as const;
const stored = Number(localStorage.getItem('speed'));
const clock = {
  age: 0,
  speed: (SPEEDS as readonly number[]).includes(stored) ? stored : 2,
  paused: false,
  /** Auto mode moves on from screens that need no choice after a short read. */
  auto: localStorage.getItem('auto') === '1',
  last: 0,
  autoFor: null as View | null,
  autoT0: 0,
};
const AUTO_READ = 7;
const baseTitle = document.title;
const shownAge = () => (screen.kind === 'live' ? Math.floor(clock.age) : view()?.status.age ?? 0);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// ── Pixel scenes ──────────────────────────────────────────────
// Thibault's v3 scene engine (#design-elements): 16 scenes x 7 regions, each plays once then rests on its last frame.
function sceneFor(): SceneKey {
  const v = view();
  if (!v || v.kind === 'ending' || v.kind === 'keep') return 'family_home';
  return simScene(sceneLife(), v.decision?.id ?? lastMoment.decision, v.kind === 'decision' ? '' : lastMoment.label);
}

// A scene keeps its start time across re-renders, so opening a card does not restart it. Clicking it replays.
let playing = { id: '', t0: 0 };
const HOLD = 1.5;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastFrame = 0;
function tickClock(ms: number) {
  const dt = clock.last ? Math.min(1, (ms - clock.last) / 1000) : 0;
  clock.last = ms;
  if (clock.paused) return;
  if (screen.kind === 'live') {
    const before = Math.floor(clock.age);
    clock.age = Math.min(screen.to, clock.age + (dt * clock.speed) / SEC_PER_YEAR);
    if (clock.age >= screen.to) return arrive();
    if (Math.floor(clock.age) !== before) render();
    else setWidth('yearsBar', liveProgress());
    return;
  }
  const v = view();
  if (screen.kind !== 'sim' || !clock.auto || !v || v.options || v.kind === 'ending') return;
  if (clock.autoFor !== v) { clock.autoFor = v; clock.autoT0 = ms; }
  const read = AUTO_READ / Math.sqrt(clock.speed);
  const done = (ms - clock.autoT0) / 1000 / read;
  setWidth('autoBar', Math.min(100, done * 100));
  if (done >= 1) next();
}

const setWidth = (id: string, pct: number) => { const el = document.getElementById(id); if (el) el.style.width = `${pct}%`; };
const liveProgress = () => (screen.kind === 'live' ? Math.round(((clock.age - screen.from) / Math.max(0.01, screen.to - screen.from)) * 100) : 100);

/** The clock reached the view the session is on: stop and show it. */
function arrive() {
  if (screen.kind !== 'live') return;
  clock.age = screen.to;
  screen = { kind: 'sim' };
  openChoice = null;
  if (document.hidden && view()?.options) document.title = tx('(!) Time to decide · One Life', '(!) ถึงเวลาตัดสินใจ · One Life');
  render();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = baseTitle; });

/** Shows the session's current view, running the clock first when it is later in the life. */
function show(fromAge: number) {
  const to = view()?.status.age ?? fromAge;
  openChoice = null;
  if (to > fromAge && !reduced) {
    clock.age = fromAge;
    screen = { kind: 'live', from: fromAge, to };
  } else {
    clock.age = to;
    screen = { kind: 'sim' };
  }
  render();
}

function paint(ms: number) {
  tickClock(ms);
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
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  pausei: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  playi: '<path d="M7 5v14l12-7Z"/>',
  auto: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
};
const icon = (name: string, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name] ?? ICON.spark}</svg>`;

/** Picks an icon for a card from words in its label. Purely decorative. */
function choiceIcon(label: string): string {
  const rules: [RegExp, string][] = [
    [/school|stud|learn|lesson|read|book|teach|certificate|exam/i, 'cap'],
    [/work|job|money|earn|sell|buy|borrow|lend|save|shop|pension|pay|trade/i, 'bag'],
    [/abroad|city|leave|move|journey|travel|go back|visit/i, 'plane'],
    [/famil|child|care|mother|father|parent|partner|marry|forgive/i, 'heart'],
    [/friend|together|others|people|join|gather|neighbour/i, 'people'],
    [/home|stay|quiet|rest|wait|house|roof|yard/i, 'home'],
  ];
  return rules.find(([re]) => re.test(label))?.[1] ?? 'spark';
}

function brand(): string {
  return `<button class="mark" data-act="home" aria-label="${tx('Back to start', 'กลับหน้าแรก')}">${icon('sprout', 'ic logo')}<span>ONE LIFE</span></button>
    <span class="tagline">${tx('A Pixel Life Simulator', 'เกมจำลองชีวิตแบบพิกเซล')}</span>`;
}

function topBar(): string {
  const l = life!;
  const v = view();
  if (!v) return `<header class="top">${brand()}<span class="grow"></span>${langSwitch()}</header>`;
  const st = v.status;
  return `<header class="top">${brand()}<span class="grow"></span>${langSwitch()}</header>
  <div class="status">
    <div class="who"><span class="avatar ${l.sex}" aria-hidden="true">${esc(st.name.slice(0, 1))}</span>
      <span class="age">${tx('Age', 'อายุ')} <b>${shownAge()}</b></span><span class="dot">·</span>
      <span class="loc">${icon('pin')}${stagePlace()}</span><span class="yr">${l.bornYear + shownAge()}</span></div>
    ${statBars(v)}
    <div class="stat money">${icon('coin', 'ic gold')}${moneyStat(v)}</div>
  </div>
  ${clockBar()}`;
}

function clockBar(): string {
  if (view()?.kind === 'ending') return '';
  const speeds = SPEEDS.map((x) => `<button data-speed="${x}" aria-pressed="${clock.speed === x}">${x}×</button>`).join('');
  const per = SEC_PER_YEAR / clock.speed;
  return `<div class="clockrow"><div class="clockbar" role="group" aria-label="${tx('Game time', 'เวลาในเกม')}">
    <button class="play-btn" data-act="pause" aria-pressed="${clock.paused}" title="${tx('Pause or resume (space)', 'หยุด/เล่นต่อ (เว้นวรรค)')}">${icon(clock.paused ? 'playi' : 'pausei')}<span>${clock.paused ? tx('Resume', 'เล่นต่อ') : tx('Pause', 'หยุด')}</span></button>
    <div class="speeds">${speeds}</div>
    <button class="toggle" data-act="auto" aria-pressed="${clock.auto}" title="${tx('Move on by itself after each result', 'เดินต่อเองหลังอ่านผลแต่ละครั้ง')}">${icon('auto')}<span>${tx('Auto', 'อัตโนมัติ')}</span></button>
    ${screen.kind === 'live' ? `<button class="skip" data-act="skip">${tx('Skip ahead', 'ข้ามไปเลย')}${icon('chevron')}</button>` : ''}
    <span class="rate">${tx(`1 year ≈ ${per < 1 ? per.toFixed(2) : per.toFixed(1)} s`, `1 ปี ≈ ${per < 1 ? per.toFixed(2) : per.toFixed(1)} วินาที`)}</span>
  </div></div>`;
}

/** The life course as stage milestones: lived, now, or still ahead. */
function timeline(): string {
  const v = view()!;
  const at = STAGES.findIndex((st) => st.id === v.status.stage.id);
  const over = v.kind === 'ending';
  const nodes = STAGES.map((st, i) => {
    const state = over ? (i <= at ? 'done' : 'never') : i === at ? 'now' : i < at ? 'done' : 'ahead';
    return `<li class="${state}"><span class="node"></span><b>${tx('Age', 'อายุ')} ${i === at && !over ? shownAge() : st.from}${i <= at ? '' : '+'}</b><span class="lbl">${esc(st.title)}</span></li>`;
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

function identityPanel(): string {
  const l = life!;
  const st = view()!.status;
  const held = st.lasting.length ? st.lasting.map((x) => esc(x.label)).join(', ') : tx('Nothing lasting yet', 'ยังไม่มี');
  return `<div class="panel">
    <h2>${esc(st.name)}</h2>
    <dl class="rows">
      <dt>${tx('Born', 'เกิด')}</dt><dd>${esc(l.country.name)}, ${l.bornYear}</dd>
      <dt>${tx('Sex', 'เพศ')}</dt><dd>${l.sex === 'female' ? tx('Female', 'หญิง') : tx('Male', 'ชาย')}</dd>
      <dt>${tx('Home', 'บ้าน')}</dt><dd>${esc(st.home)}</dd>
      <dt>${tx('Family', 'ฐานะครอบครัว')}</dt><dd>${fifth(l.wealth)}</dd>
      <dt>${tx(`In your life (${st.room.used} of ${st.room.of})`, `สิ่งที่อยู่ในชีวิต (${st.room.used} จาก ${st.room.of})`)}</dt><dd>${held}</dd>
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

function peoplePanel(): string {
  const st = view()!.status;
  return `<div class="panel"><h2>${tx('Family and friends', 'ครอบครัวและคนใกล้ตัว')}</h2>${peopleRows(st) || `<p class="note">${tx('No one close by.', 'ไม่มีใครอยู่ใกล้')}</p>`}</div>`;
}

function mapPanel(): string {
  const l = life!;
  const v = view()!;
  return `<div class="panel"><h2>${tx('Life map', 'แผนที่ชีวิต')}</h2>${lifeMap(v, Math.round(l.country.society.lifeExpectancy.value))}
    <div class="key"><span class="kg">${tx('given', 'ติดตัวมา')}</span><span class="kh">${tx('happened', 'เกิดขึ้นกับเรา')}</span><span class="kc">${tx('chosen', 'เราเลือกเอง')}</span></div>
    <p class="note">${tx(`One square is one year. The dashed square is the life expectancy in ${l.country.name}.`, `1 ช่องคือ 1 ปี ช่องเส้นประคืออายุคาดเฉลี่ยใน${l.country.name}`)}</p></div>`;
}

function stagePlace(): string {
  const l = life!;
  if (abroad()) return tx('Abroad', 'ต่างประเทศ');
  const city = /^a city/.test(view()?.status.where ?? '') || (!view() && l.setting === 'city');
  return `${esc(l.country.name)}, ${city ? tx('city', 'เมือง') : tx('countryside', 'ชนบท')}`;
}

function sceneBox(caption: string): string {
  const v = view()!;
  return `<div class="stage"><canvas class="pixel" width="320" height="200" data-scene="${sceneFor()}" data-theme="${regionFor(sceneLife())}" data-moment="${v.status.marks.length}-${v.kind}-${esc(v.title)}" title="${tx('Click to replay', 'คลิกเพื่อเล่นอีกครั้ง')}"></canvas>
    <div class="where"><span>${stagePlace()}</span><span>${esc(caption)}</span></div></div>`;
}

function layout(caption: string, center: string, final = false): string {
  return `${topBar()}
  <div class="play">
    <div class="scene-col">${sceneBox(caption)}</div>
    <div class="event-col"><div class="eventpanel">${center}</div></div>
  </div>
  ${timeline()}
  <div class="belt">${identityPanel()}${countryPanel()}${final ? '' : peoplePanel()}${mapPanel()}</div>
  ${footer()}`;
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
        <li><b>${tx('Choose, where you can', 'เลือกเท่าที่เลือกได้')}</b>${tx('About eighteen decisions. Each one moves your health, bonds, knowledge, joy or money. Some doors are closed, and you see the reason.', 'ตัดสินใจราวสิบแปดครั้ง แต่ละครั้งส่งผลต่อสุขภาพ สายสัมพันธ์ ความรู้ ความสุข หรือเงิน บางประตูปิด และคุณจะเห็นเหตุผล')}</li>
        <li><b>${tx('Keep one moment', 'เก็บหนึ่งช่วงเวลา')}</b>${tx('At the end you see the whole life: what was given, what happened and what you chose. You keep one moment from it.', 'ตอนจบคุณจะเห็นทั้งชีวิต ทั้งสิ่งที่ติดตัวมา สิ่งที่เกิดขึ้น และสิ่งที่คุณเลือก แล้วเก็บไว้หนึ่งช่วงเวลา')}</li>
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
  const v = view()!;
  const record: Life = { ...l, given: v.status.name, family: '', cast: [] };
  const lines = v.kind === 'birth' ? v.lines.filter((x) => !x.mark && !x.small).slice(1, 3) : [];
  return `<header class="top">${brand()}<span class="grow"></span>${langSwitch()}</header>
  <div class="birth-page">
    ${birthRecord(record, `<canvas class="pixel" width="320" height="200" data-scene="family_home" data-theme="${regionFor(l)}" data-moment="birth"></canvas>`)}
    ${lines.map((x) => `<p class="aside">${esc(x.text)}</p>`).join('')}
    <p class="aside">${tx('A life is a few choices and a lot of chance. Take your time.', 'ชีวิตหนึ่งมีทางเลือกไม่กี่ครั้ง ที่เหลือคือโชค ค่อยๆ ไป')}</p>
    <div class="actions"><button class="begin" data-act="next">${tx('Begin this life', 'เริ่มชีวิตนี้')}${icon('chevron')}</button><span class="seed">${tx('Seed', 'รหัสชีวิต')} <code>${esc(l.seed)}</code></span></div>
  </div>
  ${footer()}`;
}

const kicker = (ic: string, text: string) => `<span class="kicker-pill">${icon(ic)}${text}</span>`;

function popup(body: string, label: string): string {
  return `<div class="modal-back"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(label)}">${body}</div></div>`;
}

function renderLive(from: number, to: number): string {
  const v = view()!;
  const age = shownAge();
  const st = v.status;
  const ahead = v.kind === 'decision' ? tx(`Next decision at ${to}`, `ตัดสินใจครั้งต่อไปตอนอายุ ${to}`) : v.kind === 'ending' || v.kind === 'keep' ? tx('The rest of the years', 'ปีที่เหลือ') : tx(`Until age ${to}`, `จนถึงอายุ ${to}`);
  const held = st.lasting.map((x) => `<li>${esc(x.label)}</li>`).join('');
  return layout(
    `${tx('Age', 'อายุ')} ${age}, ${life!.bornYear + age}`,
    `${kicker(clock.paused ? 'pausei' : 'calendar', clock.paused ? tx('Time paused', 'หยุดเวลาไว้') : tx('Years passing', 'เวลากำลังเดิน'))}
    <h1 class="title">${tx(`Age ${age}`, `อายุ ${age} ปี`)}<small> · ${life!.bornYear + age}</small></h1>
    <div class="years"><div class="years-head"><span>${tx(`From age ${from}`, `จากอายุ ${from}`)}</span><span>${ahead}</span></div>
      <div class="years-track"><i id="yearsBar" style="width:${liveProgress()}%"></i></div></div>
    ${held ? `<p class="aside held-h">${tx('In your life now', 'สิ่งที่อยู่ในชีวิตตอนนี้')}</p><ul class="feed">${held}</ul>` : ''}
    <div class="actions"><button class="begin" data-act="skip">${tx('Skip ahead', 'ข้ามไปเลย')}${icon('chevron')}</button></div>`,
  );
}

function renderSim(): string {
  const v = view()!;
  const final = v.kind === 'ending';
  const caption = final ? tx('At the end', 'บั้นปลาย') : `${v.status.stage.title}, ${life!.bornYear + v.status.age}`;
  const kit = { icon, kicker, choiceIcon };
  if (v.kind === 'decision' && v.options) {
    const bg = layout(caption, `${kicker('pausei', tx('Time stopped', 'เวลาหยุดรอคุณ'))}<h1 class="title">${tx(`Age ${v.status.age}`, `อายุ ${v.status.age} ปี`)}<small> · ${life!.bornYear + v.status.age}</small></h1><p class="aside">${tx('A decision is waiting for you.', 'มีเรื่องให้คุณตัดสินใจ')}</p>`);
    return bg + popup(
      `<div class="modal-top"><span class="bell">${icon('bell')}</span><span>${tx('Time to decide', 'ถึงเวลาตัดสินใจ')} · ${esc(v.status.stage.title)} · ${tx('age', 'อายุ')} ${v.status.age}</span></div>
      ${centerPanel(v, openChoice, kit)}
      <p class="hint">${tx('Tap a card to see more. Choices are final.', 'แตะการ์ดเพื่อดูรายละเอียด เลือกแล้วย้อนกลับไม่ได้')}</p>`,
      v.title,
    );
  }
  const actions = final
    ? `<div class="actions">
      <button class="begin" data-act="born">${icon('spark')}${tx('Be born again', 'เกิดใหม่อีกครั้ง')}</button>
      <button class="ghost" data-act="replay">${icon('replay')}${tx('Same birth, other choices', 'เกิดแบบเดิม เลือกทางใหม่')}</button>
    </div>`
    : v.options
      ? ''
      : `<div class="actions"><button class="begin" data-act="next">${tx('Next', 'ต่อไป')}${icon('chevron')}</button>${clock.auto && !clock.paused ? `<span class="autobar" title="${tx('Auto mode', 'โหมดอัตโนมัติ')}"><i id="autoBar"></i></span>` : ''}</div>`;
  return layout(caption, centerPanel(v, openChoice, kit) + actions, final);
}

function render() {
  const s = screen;
  app.innerHTML =
    s.kind === 'start' ? renderStart() : s.kind === 'reveal' ? `<header class="top">${brand()}<span class="grow"></span>${langSwitch()}</header>${revealMarkup()}` : s.kind === 'birth' ? renderBirth() : s.kind === 'live' ? renderLive(s.from, s.to) : renderSim();
  document.body.dataset.screen = s.kind === 'sim' ? view()?.kind ?? 'sim' : s.kind;
  document.body.classList.toggle('has-modal', !!document.querySelector('.modal'));
  document.documentElement.lang = getLang();
  if (reduced) paint(0);
  document.querySelector<HTMLElement>('.modal [aria-expanded="true"], .modal .card[data-open]')?.focus({ preventScroll: true });
}

document.addEventListener('keydown', (ev) => {
  if ((ev.target as HTMLElement).closest('input') || (screen.kind !== 'live' && screen.kind !== 'sim')) return;
  if (ev.code === 'Space' && !(ev.target as HTMLElement).closest('button')) { ev.preventDefault(); clock.paused = !clock.paused; render(); }
  if (ev.key === 'Enter' && screen.kind === 'live') arrive();
});

// ── Flow ──────────────────────────────────────────────────────
function randomSeed(): string {
  const words = ['DAWN', 'RIVER', 'SALT', 'EMBER', 'MOSS', 'TIDE', 'CEDAR', 'LANTERN', 'HARBOR', 'MILLET'];
  return `${words[Math.floor(Math.random() * words.length)]}-${Math.floor(Math.random() * 900 + 100)}`;
}

function start(seed: string) {
  life = createLife(seed);
  // The simulation is given the same birth, so the reveal, the record and the life agree.
  session = new Session(life.seed, { birth: { country: life.country.id, sex: life.sex, setting: life.setting, wealth: life.wealth } });
  lastMoment = { decision: '', label: '' };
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
  if (!session?.view) return;
  const from = screen.kind === 'birth' ? 0 : session.view.status.age;
  if (!session.needsChoice && session.view.kind !== 'ending') session.next();
  show(from);
  if (screen.kind === 'live' || !view()?.options) scrollTo(0, 0);
}

app.addEventListener('click', (ev) => {
  const target = ev.target as HTMLElement;
  const langBtn = target.closest<HTMLButtonElement>('[data-lang]');
  if (langBtn) {
    setLang(langBtn.dataset.lang as Lang);
    localStorage.setItem('lang', getLang());
    return render();
  }
  const chooseBtn = target.closest<HTMLElement>('[data-choice]');
  if (chooseBtn && screen.kind === 'sim' && session?.view?.options) {
    const v = session.view;
    const index = Number(chooseBtn.dataset.choice);
    if (!v.options![index]?.open) return;
    if (v.decision) lastMoment = { decision: v.decision.id, label: v.options![index].label };
    const from = v.status.age;
    session.choose(index);
    show(from);
    scrollTo(0, 0);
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
  if (act === 'skip') return arrive();
  if (act === 'pause') { clock.paused = !clock.paused; return render(); }
  if (act === 'auto') { clock.auto = !clock.auto; clock.autoFor = null; localStorage.setItem('auto', clock.auto ? '1' : '0'); return render(); }
  if (el.dataset.speed) {
    clock.speed = Number(el.dataset.speed);
    clock.autoFor = null;
    localStorage.setItem('speed', String(clock.speed));
    return render();
  }
  if (act === 'home') {
    screen = { kind: 'start' };
    history.replaceState(null, '', location.pathname);
    return render();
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

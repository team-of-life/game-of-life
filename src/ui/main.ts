import './style.css';
import {
  choose,
  DATA_NOTE,
  describeBirth,
  ending,
  isOver,
  keep,
  createLife,
  normalizeSeed,
  SCENE_AGE,
  stagesFor,
  viewStage,
  type Life,
  type Memory,
  type Person,
  type StageView,
} from '../sim';
import { sceneSvg } from './art';

type Screen =
  | { kind: 'start' }
  | { kind: 'birth' }
  | { kind: 'stage'; view: StageView }
  | { kind: 'keep'; view: StageView; outcome: string; offered: Memory[] }
  | { kind: 'end' };

const app = document.getElementById('app')!;
let life: Life | null = null;
let screen: Screen = { kind: 'start' };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function randomSeed(): string {
  const words = ['DAWN', 'RIVER', 'SALT', 'EMBER', 'MOSS', 'TIDE', 'CEDAR', 'LANTERN', 'HARBOR', 'MILLET'];
  return `${words[Math.floor(Math.random() * words.length)]}-${Math.floor(Math.random() * 900 + 100)}`;
}

function start(seed: string) {
  life = createLife(seed);
  const url = new URL(location.href);
  url.searchParams.set('seed', life.seed);
  history.replaceState(null, '', url);
  screen = { kind: 'birth' };
  render();
}

function next() {
  if (!life) return;
  const view = viewStage(life);
  screen = view ? { kind: 'stage', view } : { kind: 'end' };
  if (!view && !isOver(life)) throw new Error('Life stalled before its end');
  render();
}

function header(age: number): string {
  if (!life) return '';
  const stages = stagesFor(life);
  const done = life.history.filter((h) => h.kept).length;
  const pct = Math.min(100, (age / life.deathAge) * 100);
  return `<header class="top">
    <div class="who"><span class="name">${esc(life.given)} ${esc(life.family)}</span><span class="meta">${esc(life.country.name)} · ${life.setting === 'city' ? 'city' : 'countryside'}</span></div>
    <div class="age"><span class="num">${age}</span><span class="unit">years</span><span class="year">${life.bornYear + age}</span></div>
    <div class="line" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="Life so far">
      <div class="fill" style="width:${pct}%"></div>
      ${stages.map((s, i) => `<span class="tick ${i < done ? 'done' : ''}" style="left:${(SCENE_AGE[s.id] / life!.deathAge) * 100}%" title="${s.title}"></span>`).join('')}
    </div>
  </header>`;
}

function peoplePanel(age: number): string {
  if (!life) return '';
  const row = (p: Person) => {
    const theirAge = age - p.offset;
    const role = p.role === 'sibling' ? (p.offset < 0 ? 'older sibling' : 'younger sibling') : p.role;
    return `<li><span class="role">${role}</span><span class="pname">${esc(p.name)}</span><span class="pmeta">${theirAge > 0 ? `${theirAge}` : 'not yet born'} · ${p.trait}</span></li>`;
  };
  const visible = life.cast.filter((p) => p.present && !(p.role === 'grandmother' && age > 20) && age - p.offset <= 90);
  return `<section class="panel people"><h3>People around you</h3><ul>${visible.map(row).join('')}</ul></section>`;
}

function countryPanel(): string {
  if (!life) return '';
  const c = life.country;
  const s = c.society;
  const rows: [string, string][] = [
    ['Income level', c.economy.income],
    ['Inequality', c.economy.inequality],
    ['School', c.economy.schoolCost],
    ['Climate', `${c.geography.climate}, ${c.geography.terrain}`],
    ['Hazards', c.geography.hazards.join(', ')],
    ['Government', c.politics.government],
    ['Stability', c.politics.stability],
    ['Military service', { none: 'no draft', lottery: 'draft lottery for men', registration: 'men must register' }[c.politics.militaryService]],
    ['Passport', c.politics.passport],
    ['Languages', s.languages.join(', ')],
    ['Faiths', s.religions.join(', ')],
    ['Live in cities', `${s.urbanShare}%`],
    ['Children per woman', `${s.childrenPerWoman.value}`],
    ['Life expectancy', `${s.lifeExpectancy.value}`],
  ];
  return `<details class="panel country"><summary>About ${esc(c.name)}</summary>
    <dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <p class="note">${esc(DATA_NOTE)}</p>
  </details>`;
}

function layout(age: number, stage: Parameters<typeof sceneSvg>[1], main: string): string {
  return `${header(age)}
  <div class="grid">
    <div class="main">
      <figure class="scene">${sceneSvg(life!, stage, age)}</figure>
      ${main}
    </div>
    <aside class="side">${stage === 'end' ? '' : peoplePanel(age)}${countryPanel()}</aside>
  </div>`;
}

function renderStart(): string {
  return `<section class="start">
    <p class="kicker">a quiet game about chance</p>
    <h1>One Life</h1>
    <p class="lede">About 130 million people are born each year. You will be one of them. You do not choose where, to whom, or with what.</p>
    <p class="lede soft">There is no score. Some doors will be closed, and you will see why. At each stage of your life you keep one moment.</p>
    <div class="actions">
      <button class="primary" data-act="born">Be born</button>
      <button data-act="demo">Demo life</button>
    </div>
    <form class="seedform" data-act="seed">
      <label for="seed">Or enter a seed to relive a life</label>
      <div><input id="seed" name="seed" autocomplete="off" placeholder="e.g. DEMO" /><button type="submit">Go</button></div>
    </form>
  </section>`;
}

function renderBirth(): string {
  const l = life!;
  return layout(
    0,
    'early',
    `<article class="card birth fade">
      <p class="kicker">This second, somewhere</p>
      <h2>You are born.</h2>
      <p class="story">${esc(describeBirth(l))}</p>
      <p class="story soft">You will grow up ${l.traits.join(' and ')}, with a gift for ${l.aptitude}. Nobody knows that yet.</p>
      <p class="seed">Seed <code>${esc(l.seed)}</code></p>
      <button class="primary" data-act="next">Begin</button>
    </article>`,
  );
}

function renderStage(view: StageView): string {
  const choices = view.scene.choices
    .map(
      (c, i) => `<li>
      <button class="choice" data-choice="${esc(c.id)}" ${c.locked ? 'disabled aria-disabled="true"' : ''}>
        <span class="n">${i + 1}</span><span class="label">${esc(c.label)}</span>
      </button>
      ${c.locked ? `<p class="reason"><strong>Closed.</strong> ${esc(c.reason ?? '')}</p>` : ''}
      ${c.why ? `<details class="why"><summary>Why?</summary><p>About <strong>${c.why.value}${c.why.what.startsWith('children') || c.why.what.startsWith('years') ? '' : '%'}</strong> ${esc(c.why.what)}.</p><p class="src">${esc(c.why.source)}</p></details>` : ''}
    </li>`,
    )
    .join('');
  return layout(
    view.age,
    view.stage.id,
    `<div class="years fade">${view.interlude.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
    ${view.event ? `<p class="event fade">${esc(view.event.text)}</p>` : ''}
    <article class="card fade slow">
      <p class="kicker">${esc(view.stage.title)} · age ${view.age}</p>
      <h2>${esc(view.scene.title)}</h2>
      <p class="story">${esc(view.scene.text)}</p>
      <ol class="choices">${choices}</ol>
    </article>`,
  );
}

function renderKeep(view: StageView, outcome: string, offered: Memory[]): string {
  return layout(
    view.age,
    view.stage.id,
    `<article class="card fade">
      <p class="kicker">${esc(view.stage.title)} · age ${view.age}</p>
      <p class="story outcome">${esc(outcome)}</p>
    </article>
    <section class="keep fade slow">
      <h3>Keep one moment from these years</h3>
      <p class="soft">Only what you keep will be told at the end.</p>
      <div class="memories">${offered
        .map((m) => `<button class="memory ${m.kind}" data-keep="${esc(m.id)}"><span class="mk">${{ choice: 'what you did', world: 'what happened', person: 'someone', texture: 'how it felt' }[m.kind]}</span>${esc(m.text)}</button>`)
        .join('')}</div>
    </section>`,
  );
}

function renderEnd(): string {
  const l = life!;
  const e = ending(l);
  return layout(
    e.age,
    'end',
    `<article class="card end fade">
      <p class="kicker">${e.year}</p>
      <h2>${esc(e.shape)}</h2>
      ${e.lines.map((t) => `<p class="story">${esc(t)}</p>`).join('')}
    </article>
    <section class="card told fade slow">
      <h3>Your life, as you kept it</h3>
      <ol class="kept">${e.kept.map((m) => `<li>${esc(m.text)}</li>`).join('')}</ol>
      <p class="soft">Remembered by ${esc(e.rememberedBy.join(', '))}.</p>
    </section>
    <section class="card fade slower">
      <h3>Born the same second</h3>
      <ul class="others">${e.sameSecond.map((o) => `<li><strong>${esc(o.name)}</strong> <span class="soft">${esc(o.country)}</span><br/>${esc(o.line)}</li>`).join('')}</ul>
      <details class="why"><summary>Where the numbers come from</summary>${e.sources.map((s) => `<p class="src">${esc(s)}</p>`).join('')}</details>
      <div class="actions">
        <button class="primary" data-act="born">Be born again</button>
        <button data-act="replay">Same birth, other choices</button>
      </div>
    </section>`,
  );
}

function render() {
  const s = screen;
  app.innerHTML =
    s.kind === 'start' ? renderStart() : s.kind === 'birth' ? renderBirth() : s.kind === 'stage' ? renderStage(s.view) : s.kind === 'keep' ? renderKeep(s.view, s.outcome, s.offered) : renderEnd();
  document.body.dataset.screen = s.kind;
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

app.addEventListener('click', (ev) => {
  const el = (ev.target as HTMLElement).closest('button');
  if (!el || el.disabled) return;
  const act = el.dataset.act;
  if (act === 'born') return start(randomSeed());
  if (act === 'demo') return start('DEMO');
  if (act === 'replay' && life) return start(life.seed);
  if (act === 'next') return next();
  if (el.dataset.choice && screen.kind === 'stage' && life) {
    const r = choose(life, el.dataset.choice);
    life = r.life;
    screen = { kind: 'keep', view: screen.view, outcome: r.outcome, offered: r.offered };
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

const initial = new URLSearchParams(location.search).get('seed');
if (initial) start(normalizeSeed(initial));
else render();

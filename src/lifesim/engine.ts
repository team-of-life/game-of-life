import { COUNTRIES, DATA_NOTE, countryById } from '../sim/countries.ts';
import { band, leaveLock, pensionLock, schoolLock, workLock } from '../sim/odds.ts';
import type { Lock } from '../sim/odds.ts';
import { boyShare, drawCause, drawDeathAge, real, sexKey } from '../sim/realdata.ts';
import { normal, normalizeSeed, pick, stream, weighted } from '../sim/rng.ts';
import type { Rng } from '../sim/rng.ts';
import type { Life as LegacyLife, WorldEventKind } from '../sim/types.ts';
import { CRISES } from './content/crises.ts';
import { ELEMENTS } from './content/elements.ts';
import { EVENTS } from './content/events.ts';
import { EVERYDAY, HABITS } from './content/everyday.ts';
import { TURNING } from './content/turning.ts';
import { PLANS, STAGES, TUNING } from './tuning.ts';
import type { PlanName } from './tuning.ts';
import type {
  Aptitude,
  Change,
  Cond,
  Country,
  DecisionDef,
  DecisionTrace,
  Delta,
  Lasting,
  LastingDef,
  Lean,
  Line,
  LockKey,
  Mark,
  Money,
  OptionDef,
  OptionView,
  Outcome,
  Person,
  Place,
  Role,
  Setting,
  Sex,
  SlotType,
  StageDef,
  StageId,
  StatKey,
  Stats,
  Status,
  Summary,
  Trait,
  Typical,
  View,
  ViewKind,
  Wealth,
} from './types.ts';

export const DECISIONS: DecisionDef[] = [...TURNING, ...EVERYDAY, ...EVENTS, ...CRISES];

const STAT_KEYS: StatKey[] = ['health', 'bonds', 'knowledge', 'joy'];
const STAT_NAME: Record<StatKey | 'money' | 'income', string> = {
  health: 'Health',
  bonds: 'Bonds',
  knowledge: 'Knowledge',
  joy: 'Joy',
  money: 'Money',
  income: 'Pay',
};
const TRAITS: Trait[] = ['curious', 'stubborn', 'gentle', 'restless', 'watchful', 'funny', 'proud', 'patient'];
const APTITUDES: Aptitude[] = ['numbers', 'hands', 'words', 'music', 'caring', 'moving'];
const WORLD_ORDER: WorldEventKind[] = ['drought', 'flood', 'storm', 'earthquake', 'epidemic', 'currency', 'coup', 'unrest', 'boom'];
const BIRTH_FAMILY: Role[] = ['mother', 'father', 'sibling', 'grandmother'];
const LOCKS: Record<LockKey, (l: LegacyLife) => Lock | null> = { school: schoolLock, work: workLock, leave: leaveLock, pension: pensionLock };

export interface Birth {
  country: string;
  sex: Sex;
  setting: Setting;
  wealth: Wealth;
}

export interface LifeOptions {
  plan?: PlanName;
  /** Fix some or all of the birth lottery (for comparisons and tests). */
  birth?: Partial<Birth>;
  /** Work out the "typical" marks by simulating other lives from the same birth. */
  typical?: boolean;
}

interface State {
  seed: string;
  plan: PlanName;
  country: Country;
  sex: Sex;
  setting: Setting;
  wealth: Wealth;
  name: string;
  family: string;
  traits: Trait[];
  aptitude: Aptitude;
  luck: { school: number; work: number; leave: number; pension: number };
  /** Age at death drawn from the country's life table for this sex and household. */
  tableAge: number;
  age: number;
  stage: StageDef;
  place: Place;
  stats: Stats;
  /** Health on the uneventful path: the reference for length of life. */
  refHealth: number;
  savings: number;
  /** Added to what the work pays, as a share. */
  job: number;
  onOwn: boolean;
  lasting: Lasting[];
  flags: Set<string>;
  leans: Record<Lean, number>;
  cast: Person[];
  shown: Set<string>;
  overlay: string[];
  marks: Mark[];
  seen: Set<string>;
  seenThisStage: Set<string>;
  typical: Map<StageId, Typical> | null;
  /** `chosen`: the death followed from a card the player took, not from the life table. */
  dead: { age: number; cause: string; chosen: boolean } | null;
  trace: { decisions: DecisionTrace[]; crises: number; strained: number; softened: number; habits: number; seconds: number; stages: { stage: StageId; stats: Stats; savings: number }[] };
}

// ── Small helpers ──────────────────────────────────────────────

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const cap = (text: string) => (text ? text[0].toUpperCase() + text.slice(1) : text);
/** GDP per person (PPP) from the team data: the yardstick every money amount is scaled by. */
export const baseIncome = (c: Country) => real(c.iso3).gdp;
/** Income of one fifth of households relative to the average, from the country's own income shares. */
const fifthOf = (c: Country, wealth: Wealth) => real(c.iso3).quint[wealth - 1] * 5;

/** Amounts are rounded so they read as money, not as arithmetic. */
export function formatMoney(amount: number): string {
  const abs = Math.abs(amount);
  const step = abs >= 10000 ? 100 : abs >= 1000 ? 10 : abs >= 100 ? 5 : 1;
  const rounded = Math.round(abs / step) * step;
  return `${amount < 0 ? '-' : ''}$${rounded.toLocaleString('en-US')}`;
}

function legacy(s: State): LegacyLife {
  return {
    seed: s.seed,
    bornYear: 0,
    country: s.country,
    sex: s.sex,
    setting: s.setting,
    wealth: s.wealth,
    given: s.name,
    family: s.family,
    traits: s.traits,
    aptitude: s.aptitude,
    cast: [],
    luck: { ...s.luck, health: 0, lottery: 0 },
    deathAge: 0,
    place: s.place,
    flags: [],
    history: [],
  };
}

function person(s: State, role: Role): Person | undefined {
  return s.cast.find((p) => p.role === role && p.alive && p.present);
}

function anyone(s: State, role: Role): Person | undefined {
  return s.cast.find((p) => p.role === role);
}

function lastingOf(s: State, kind: string): Lasting | undefined {
  return s.lasting.find((l) => l.kind === kind);
}

function roomUsed(s: State): number {
  return Math.max(0, s.lasting.reduce((sum, l) => sum + (l.slots ?? 0), 0));
}

function homeText(s: State): string {
  if (s.place === 'abroad') return 'a shared room abroad';
  if (lastingOf(s, 'old-home')?.shows?.includes('home:childs-house')) return 'your child’s house';
  return s.country.texture.homes[s.place === 'city' ? 'city' : s.setting][homeBand(s)];
}

/** The home follows the money: the household's in childhood, your own after. */
function homeBand(s: State): 'poor' | 'middle' | 'rich' {
  if (!s.onOwn) return band(legacy(s));
  const base = baseIncome(s.country);
  const means = Math.max(income(s) / base, s.savings / (4 * base));
  return means < 0.7 ? 'poor' : means < 1.6 ? 'middle' : 'rich';
}

function workplace(s: State): string {
  const list = s.country.economy.livelihoods[s.place === 'home' ? s.setting : 'city'];
  return list[(s.name.length + s.family.length) % list.length];
}

function fill(s: State, text: string): string {
  const fallback: Record<string, string> = {
    mother: 'your mother',
    father: 'your father',
    sibling: 'your sibling',
    friend: 'an old friend',
    partner: 'your partner',
    child: 'your eldest',
    grandmother: 'your grandmother',
  };
  const t = s.country.texture;
  const turn = s.age + s.name.length;
  return text.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (key in fallback) return anyone(s, key as Role)?.name ?? fallback[key];
    switch (key) {
      case 'name':
        return s.name;
      case 'country':
        return s.country.name;
      case 'home':
        return homeText(s);
      case 'work':
        return workplace(s);
      case 'food':
        return t.foods[turn % t.foods.length];
      case 'festival':
        return t.festivals[turn % t.festivals.length];
      case 'illness':
        return s.country.society.commonIllness;
      case 'pastime':
        return lastingOf(s, 'pastime')?.label ?? 'what you love doing';
      case 'roam':
        return s.setting === 'countryside' ? 'the fields and the paths' : 'the streets and the rooftops';
      case 'charges':
        return s.setting === 'countryside' ? 'the animals' : 'the little ones in the lane';
      default:
        throw new Error(`Unknown slot {${key}} in "${text}"`);
    }
  });
}

// ── Money ──────────────────────────────────────────────────────

function workPays(s: State): number {
  const m = TUNING.money;
  const where = s.place === 'home' ? m.place.home[s.setting] : m.place[s.place];
  const shut = workLock(legacy(s)) ? m.lockedWork : 1;
  const skill = m.earnBase + m.earnPerKnowledge * s.stats.knowledge;
  return baseIncome(s.country) * where * skill * m.connections[s.wealth - 1] * Math.max(0.3, 1 + s.job) * shut;
}

function income(s: State): number {
  const m = TUNING.money;
  if (!s.onOwn) return baseIncome(s.country) * fifthOf(s.country, s.wealth);
  if (s.flags.has('retired')) {
    const share = s.flags.has('pension') ? m.pension : m.noPension + (s.flags.has('kept-by-children') ? 0.2 : 0);
    return workPays(s) * share;
  }
  return workPays(s);
}

/** What is put aside (or lost) in an ordinary year. */
function yearly(s: State): number {
  const base = baseIncome(s.country);
  const upkeep = s.lasting.reduce((sum, l) => sum + (l.money ?? 0), 0);
  const earned = income(s);
  const short = s.onOwn ? Math.max(0, TUNING.money.subsistence * base - earned) : 0;
  return earned * TUNING.money.saveRate + upkeep * base - short;
}

function moneyOf(s: State): Money {
  return { savings: s.savings, income: income(s), whose: s.onOwn ? 'you' : 'household' };
}

// ── Length of life ─────────────────────────────────────────────

/** Life expectancy at birth for this country and sex, from the team data. */
function expectedAge(s: State): number {
  return real(s.country.iso3)[sexKey(s.sex)].e0;
}

/** The age this life is heading for, given its Health right now. */
function fatedAge(s: State): number {
  const d = TUNING.death;
  return s.tableAge + d.perHealth * (s.stats.health - s.refHealth);
}

function die(s: State, age: number, cause: string, chosen = false) {
  s.dead = { age: clamp(Math.round(age), s.age, TUNING.death.oldest), cause, chosen };
  s.age = s.dead.age;
}

// ── Conditions ─────────────────────────────────────────────────

function check(s: State, c: Cond): boolean {
  if ('flag' in c) return s.flags.has(c.flag);
  if ('noFlag' in c) return !s.flags.has(c.noFlag);
  if ('has' in c) return !!lastingOf(s, c.has);
  if ('lacks' in c) return !lastingOf(s, c.lacks);
  if ('min' in c) return STAT_KEYS.every((k) => c.min[k] === undefined || s.stats[k] >= c.min[k]!);
  if ('max' in c) return STAT_KEYS.every((k) => c.max[k] === undefined || s.stats[k] <= c.max[k]!);
  if ('cast' in c) return !!person(s, c.cast);
  if ('noCast' in c) return !person(s, c.noCast);
  if ('sex' in c) return s.sex === c.sex;
  if ('setting' in c) return s.setting === c.setting;
  if ('place' in c) return s.place === c.place;
  if ('notPlace' in c) return s.place !== c.notPlace;
  if ('country' in c) return c.country(s.country);
  if ('crowded' in c) return roomUsed(s) > TUNING.room;
  if ('stage' in c) return c.stage.includes(s.stage.id);
  if ('saved' in c) return s.savings >= c.saved * baseIncome(s.country);
  return c.any.some((x) => check(s, x));
}

const all = (s: State, conds: Cond[] | undefined) => !conds || conds.every((c) => check(s, c));

// ── Applying changes ───────────────────────────────────────────

function applyDelta(s: State, d: Delta | undefined, scale = 1) {
  if (!d) return;
  for (const k of STAT_KEYS) {
    const v = d[k];
    if (v) s.stats[k] = clamp(s.stats[k] + v * scale, TUNING.stat.min, TUNING.stat.max);
  }
  if (d.money) s.savings += d.money * scale * baseIncome(s.country);
  if (d.income) s.job += d.income * scale;
}

function addLasting(s: State, def: LastingDef) {
  s.lasting = s.lasting.filter((l) => l.kind !== def.kind);
  s.lasting.push({ ...def, label: fill(s, def.label), since: s.age });
}

function drawPerson(s: State, role: Role): Person {
  const names = s.country.texture.names;
  const rng = stream(s.seed, `person:${role}:${s.age}`);
  const taken = new Set([s.name, ...s.cast.map((p) => p.name)]);
  const pool = role === 'friend' ? names[s.sex] : [...names.female, ...names.male];
  const free = pool.filter((n) => !taken.has(n));
  const offset = role === 'child' ? s.age + 1 : Math.floor(rng() * 7) - 3;
  const lifespan = clamp(s.country.society.lifeExpectancy.value + TUNING.death.spread * normal(rng), s.age - offset + 6, 101);
  return { role, name: pick(rng, free.length ? free : pool), offset, alive: true, present: true, near: true, dies: role === 'child' ? 999 : lifespan + offset };
}

function applyOutcome(s: State, o: Outcome) {
  // People join first so that their names can be used in what follows.
  for (const role of o.joins ?? []) {
    const known = person(s, role);
    if (known) known.near = true;
    else {
      s.cast = s.cast.filter((p) => p.role !== role);
      s.cast.push(drawPerson(s, role));
    }
  }
  applyDelta(s, o.effects);
  if (o.clearDebt) s.savings = Math.max(s.savings, 0);
  for (const kind of o.drops ?? []) s.lasting = s.lasting.filter((l) => l.kind !== kind);
  if (o.adds) addLasting(s, o.adds);
  for (const f of o.flags ?? []) s.flags.add(f);
  if (o.place) s.place = o.place;
  // Leaving home leaves the people of home behind: still in the life, no longer in the scene.
  if (o.place || o.flags?.includes('moved-away')) for (const p of s.cast) if (BIRTH_FAMILY.includes(p.role) || p.role === 'friend') p.near = false;
  for (const role of o.leaves ?? []) {
    const p = person(s, role);
    if (p) p.present = false;
  }
  for (const id of o.shows ?? []) s.shown.add(id);
  for (const id of o.hides ?? []) s.shown.delete(id);
}

// ── Views ──────────────────────────────────────────────────────

function snapshot(s: State) {
  return { stats: { ...s.stats }, savings: s.savings, income: income(s) };
}

function changesSince(s: State, before: ReturnType<typeof snapshot>): Change[] {
  const out: Change[] = [];
  for (const k of STAT_KEYS) if (before.stats[k] !== s.stats[k]) out.push({ key: k, from: before.stats[k], to: s.stats[k] });
  if (Math.round(before.savings) !== Math.round(s.savings)) out.push({ key: 'money', from: before.savings, to: s.savings });
  const now = income(s);
  if (Math.abs(now - before.income) > 0.005 * baseIncome(s.country)) out.push({ key: 'income', from: before.income, to: now });
  return out;
}

function elementIds(s: State): string[] {
  const ids = new Set<string>(s.shown);
  for (const l of s.lasting) for (const id of l.shows ?? []) ids.add(id);
  return [...ids];
}

function status(s: State): Status {
  const where = s.place === 'abroad' ? `abroad, far from ${s.country.name}` : `${s.place === 'city' || s.setting === 'city' ? 'a city' : 'the countryside'} in ${s.country.name}`;
  const ids = elementIds(s);
  const people = s.cast.filter((p) => p.alive && p.present && p.near).map((p) => `${p.name} (${p.role})`);
  for (const id of ids) if (ELEMENTS[id].kind === 'person' && id !== 'person:mother-old' && id !== 'person:children') people.push(ELEMENTS[id].name);
  const homeNotes = ids.filter((id) => ELEMENTS[id].kind === 'home' && id !== 'home:childs-house').map((id) => ELEMENTS[id].name.replace(/^Home, /, ''));
  return {
    name: `${s.name} ${s.family}`,
    age: s.age,
    stage: s.stage,
    where,
    stats: { ...s.stats },
    money: moneyOf(s),
    typical: typicalNow(s),
    home: homeText(s) + (homeNotes.length ? ` (${homeNotes.join(', ').toLowerCase()})` : ''),
    people,
    things: [...ids.filter((id) => ELEMENTS[id].kind === 'object'), ...s.overlay].map((id) => ELEMENTS[id].name),
    lasting: s.lasting.map((l) => ({ label: l.label, slots: l.slots ?? 0 })),
    room: { used: roomUsed(s), of: TUNING.room },
    marks: [...s.marks],
  };
}

/** The typical marks for this age, between the stage's start and the next one's. */
function typicalNow(s: State): Typical | null {
  const here = s.typical?.get(s.stage.id);
  if (!here) return null;
  const nextStage = STAGES[STAGES.indexOf(s.stage) + 1];
  const there = nextStage ? s.typical!.get(nextStage.id) : undefined;
  if (!there || s.age <= s.stage.from) return here;
  const t = clamp((s.age - s.stage.from) / (nextStage.from - s.stage.from), 0, 1);
  const mix = (a: number, b: number) => a + (b - a) * t;
  const stats = { ...here.stats };
  for (const k of STAT_KEYS) stats[k] = Math.round(mix(here.stats[k], there.stats[k]));
  // Savings are reset when a young adult starts out alone, so do not blend across that line.
  const savings = nextStage.id === 'young' ? here.savings : mix(here.savings, there.savings);
  return { stats, savings, lifespan: here.lifespan };
}

function view(s: State, kind: ViewKind, title: string, lines: Line[], changes: Change[] = []): View {
  return { kind, status: status(s), title, lines, changes };
}

function arrows(d: Partial<Stats>): string {
  return STAT_KEYS.filter((k) => d[k]).map((k) => `${d[k]! > 0 ? '▲' : '▼'} ${STAT_NAME[k]}`).join(', ');
}

// ── Options ────────────────────────────────────────────────────

function costOf(s: State, o: OptionDef): number {
  const c = typeof o.cost === 'function' ? o.cost(s.country) : (o.cost ?? 0);
  return c * baseIncome(s.country);
}

function oddsOf(s: State, o: OptionDef): number {
  if (!o.gamble) return 1;
  let odds = o.gamble.odds;
  for (const k of STAT_KEYS) odds += (o.gamble.per?.[k] ?? 0) * s.stats[k];
  return clamp(odds, 0.05, 0.95);
}

function optionView(s: State, o: OptionDef): OptionView {
  const cost = costOf(s, o);
  const owner = s.onOwn ? 'you have' : 'the household has';
  let reason: string | null = null;
  let source: string | null = null;
  const failed = o.requires?.find((r) => !check(s, r.cond));
  const lock = o.lock ? LOCKS[o.lock](legacy(s)) : null;
  if (failed) reason = fill(s, failed.reason);
  else if (lock) {
    reason = `Not open: ${lock.reason}`;
    source = lock.why?.source ?? null;
  } else if (cost > 0 && s.savings < cost) reason = `Not open: it costs ${formatMoney(cost)} and ${owner} ${formatMoney(s.savings)}.`;

  const e = o.effects ?? {};
  const base = baseIncome(s.country);
  const moneyNow = (e.money ?? 0) * base - cost;
  const tags = STAT_KEYS.filter((k) => e[k]).map((k) => `${e[k]! > 0 ? '▲' : '▼'} ${STAT_NAME[k]}`);
  if (Math.abs(moneyNow) >= 1) tags.push(`${moneyNow > 0 ? '▲' : '▼'} ${formatMoney(Math.abs(moneyNow))}`);
  if (e.income) tags.push(`${e.income > 0 ? '▲' : '▼'} Pay`);
  const extras = [...(o.adds ? ['lasts'] : []), ...(o.gamble ? ['not certain'] : [])];

  const detail: string[] = [];
  if (tags.length) detail.push(`Now: ${tags.join(', ')}.`);
  if (o.adds) {
    const parts: string[] = [];
    const from = o.adds.upkeepFrom ? `, from ${STAGES.find((st) => st.id === o.adds!.upkeepFrom)!.title.toLowerCase()} on` : '';
    if (o.adds.upkeep && arrows(o.adds.upkeep)) parts.push(`${arrows(o.adds.upkeep)} each time the years pass${from}`);
    if (o.adds.money) parts.push(`${o.adds.money > 0 ? 'brings in' : 'costs'} ${formatMoney(Math.abs(o.adds.money) * base)} a year`);
    if ((o.adds.slots ?? 0) > 0) parts.push(`takes ${o.adds.slots === 1 ? 'one' : 'two'} of your ${TUNING.room} places`);
    if (parts.length) detail.push(`While it lasts: ${parts.join('; ')}.`);
  }
  if (o.gamble) detail.push(`Not certain: it goes well about ${Math.round(oddsOf(s, o) * 10) * 10} times in 100.`);
  if (o.price) detail.push(`Costs: ${fill(s, o.price)}`);

  const odds = oddsOf(s, o);
  const lose = o.gamble?.lose.effects ?? {};
  const preview: Delta = {};
  for (const k of STAT_KEYS) preview[k] = ((e[k] ?? 0) + (o.adds?.upkeep?.[k] ?? 0)) * odds + (lose[k] ?? 0) * (1 - odds);
  if (o.fatal) preview.health = (preview.health ?? 0) - 10 * (1 - odds);
  preview.money = ((e.money ?? 0) + (o.adds?.money ?? 0) * 10 + (e.income ?? 0) * 3) * odds + (lose.money ?? 0) * (1 - odds) - cost / base;

  return {
    id: o.id,
    label: fill(s, o.label),
    open: !reason,
    reason,
    source,
    tags: [...tags.slice(0, 3 - extras.length), ...extras],
    detail,
    preview,
    lasts: !!o.adds,
  };
}

/** The cards on the table: never more than three, and never all closed. */
function dealOptions(s: State, def: DecisionDef, rng: Rng): { def: OptionDef; view: OptionView }[] {
  let pool = def.options.filter((o) => all(s, o.when)).map((o) => ({ def: o, view: optionView(s, o) }));
  const limit = Math.min(def.offer ?? 3, 3);
  if (pool.length > limit) {
    const gifts = new Set<string>([s.aptitude, ...s.traits]);
    const rest = [...pool];
    const drawn: typeof pool = [];
    while (drawn.length < limit) {
      const next = weighted(rng, rest, (c) => (c.def.bias?.some((b) => gifts.has(b)) ? 3 : 1));
      drawn.push(rest.splice(rest.indexOf(next), 1)[0]);
    }
    if (!drawn.some((c) => c.view.open)) {
      const open = rest.find((c) => c.view.open);
      if (open) drawn[drawn.length - 1] = open;
    }
    const order = new Map(pool.map((c, i) => [c.def.id, i]));
    pool = drawn.sort((a, b) => order.get(a.def.id)! - order.get(b.def.id)!);
  }
  if (!pool.some((c) => c.view.open)) throw new Error(`Decision "${def.id}" has no open option for seed ${s.seed}`);
  return pool;
}

// ── Choosing the next decision ─────────────────────────────────

function byId(id: string): DecisionDef {
  const found = DECISIONS.find((d) => d.id === id);
  if (!found) throw new Error(`Unknown decision: ${id}`);
  return found;
}

function crisisFor(s: State): DecisionDef | null {
  const at = TUNING.crisisAt;
  const wanted =
    s.stats.health <= at ? 'crisis-health' : s.savings < 0 ? 'crisis-money' : s.stats.bonds <= at ? 'crisis-bonds' : s.stats.joy <= at ? 'crisis-joy' : roomUsed(s) > TUNING.room ? 'crisis-room' : null;
  if (!wanted || s.seenThisStage.has(wanted)) return null;
  return byId(wanted);
}

function candidates(s: State, type: SlotType): DecisionDef[] {
  return DECISIONS.filter((d) => d.type === type && d.stages.includes(s.stage.id) && !s.seen.has(d.id) && !s.seenThisStage.has(d.id) && all(s, d.when));
}

function drawWorldEvent(s: State, rng: Rng): DecisionDef | null {
  const span = Math.min(s.stage.to - s.stage.from + 1, 20);
  for (const kind of WORLD_ORDER) {
    const rate = s.country.eventsPerDecade[kind] ?? 0;
    const roll = rng();
    const def = DECISIONS.find((d) => d.world === kind);
    if (!def || s.seen.has(def.id) || !def.stages.includes(s.stage.id)) continue;
    if (roll < Math.min(TUNING.world.capPerStage, ((rate * span) / 10) * TUNING.world.scale)) return def;
  }
  return null;
}

function drawDecision(s: State, type: SlotType, slot: number): DecisionDef | null {
  const rng = stream(s.seed, `draw:${s.stage.id}:${slot}`);
  if (type === 'event') {
    const world = drawWorldEvent(s, rng);
    if (world) return world;
  }
  let pool = candidates(s, type).filter((d) => !d.world);
  // When every turning point is settled, an ordinary day takes the slot.
  if (pool.length === 0 && type === 'turning') pool = candidates(s, 'everyday');
  if (pool.length === 0) return null;
  return weighted(rng, pool, (d) => (d.type === 'turning' ? (d.priority ?? 1) ** 2 : (d.weight ?? 1)));
}

/** Ages at which a stage's decisions fall, spread across its first years. */
function slotAges(stage: StageDef, count: number): number[] {
  const span = Math.min(stage.to, stage.from + (stage.id === 'old' ? 9 : 15)) - stage.from;
  return Array.from({ length: count }, (_, i) => stage.from + Math.round(((i + 0.5) * span) / count));
}

// ── Birth ──────────────────────────────────────────────────────

function born(seedText: string, opts: LifeOptions): State {
  const seed = normalizeSeed(seedText);
  const birth = stream(seed, 'birth');
  const drawn = weighted(birth, COUNTRIES, (c) => c.birthsM);
  const drawnSetting: Setting = birth() * 100 < drawn.society.urbanShare ? 'city' : 'countryside';
  const drawnSex: Sex = birth() < boyShare(drawn.iso3) ? 'male' : 'female';
  const drawnWealth = (1 + Math.floor(birth() * 5)) as Wealth;
  const country = opts.birth?.country ? countryById(opts.birth.country) : drawn;
  const setting = opts.birth?.setting ?? (opts.birth?.country ? (stream(seed, 'setting')() * 100 < country.society.urbanShare ? 'city' : 'countryside') : drawnSetting);
  const sex = opts.birth?.sex ?? drawnSex;
  const wealth = opts.birth?.wealth ?? drawnWealth;

  const who = stream(seed, 'person');
  const names = country.texture.names;
  const name = pick(who, names[sex]);
  const family = pick(who, names.family);
  const traits = [pick(who, TRAITS)];
  const second = pick(who, TRAITS.filter((t) => t !== traits[0]));
  traits.push(second);
  const aptitude = pick(who, APTITUDES);

  const luck = stream(seed, 'luck');
  const h = TUNING.health;
  const le = country.society.lifeExpectancy.value;
  const health = clamp(Math.round(h.start + (le - h.lifeYearsAt) * h.perLifeYears + (wealth - 3) * h.perWealth), 2, 8);
  const base = baseIncome(country);

  const s: State = {
    seed,
    plan: opts.plan ?? 'dense',
    country,
    sex,
    setting,
    wealth,
    name,
    family,
    traits,
    aptitude,
    luck: { school: luck(), work: luck(), leave: luck(), pension: luck() },
    tableAge: drawDeathAge(country.iso3, sex, wealth, stream(seed, 'fate')),
    age: 0,
    stage: STAGES[0],
    place: 'home',
    stats: { health, bonds: 5, knowledge: 0, joy: 5 },
    refHealth: health,
    savings: base * fifthOf(country, wealth) * TUNING.money.startSavings[wealth - 1] * 5,
    job: 0,
    onOwn: false,
    lasting: [],
    flags: new Set(),
    leans: { people: 0, work: 0, body: 0, learning: 0, self: 0 },
    cast: [],
    shown: new Set(),
    overlay: [],
    marks: [],
    seen: new Set(),
    seenThisStage: new Set(),
    typical: null,
    dead: null,
    trace: { decisions: [], crises: 0, strained: 0, softened: 0, habits: 0, seconds: TUNING.seconds.opening, stages: [] },
  };

  // The family you are born into.
  const cast = stream(seed, 'cast');
  const taken = new Set([name]);
  const fresh = (pool: string[]) => {
    const free = pool.filter((n) => !taken.has(n));
    const chosen = pick(cast, free.length ? free : pool);
    taken.add(chosen);
    return chosen;
  };
  const elder = (role: Role, pool: string[], gap: number, present: boolean): Person => ({
    role,
    name: fresh(pool),
    offset: -gap,
    alive: true,
    present,
    near: true,
    dies: clamp(le + TUNING.death.spread * normal(cast), gap + 6, 101) - gap,
  });
  s.cast.push(elder('mother', names.female, 18 + Math.floor(cast() * 17), true));
  s.cast.push(elder('father', names.male, 21 + Math.floor(cast() * 19), cast() < 0.88));
  s.cast.push(elder('grandmother', names.female, 45 + Math.floor(cast() * 20), cast() < (setting === 'countryside' ? 0.75 : 0.55)));
  if (cast() < clamp((country.society.childrenPerWoman.value - 0.8) / 2.5, 0.15, 0.95)) {
    const gap = cast() < 0.5 ? -(2 + Math.floor(cast() * 6)) : 2 + Math.floor(cast() * 5);
    s.cast.push({ role: 'sibling', name: fresh(cast() < 0.5 ? names.female : names.male), offset: gap, alive: true, present: true, near: true, dies: clamp(le + TUNING.death.spread * normal(cast), 30, 101) + gap });
  }
  s.cast = s.cast.filter((p) => p.present);
  return s;
}

// ── The years pass ─────────────────────────────────────────────

function advance(s: State, toAge: number) {
  if (toAge <= s.age) return;
  s.savings += (toAge - s.age) * yearly(s);
  s.age = toAge;
}

function passage(s: State, next: StageDef): View {
  const before = snapshot(s);
  const lines: Line[] = [];
  const from = s.age;

  const saved = (next.from - s.age) * yearly(s);
  advance(s, next.from);
  const who = s.onOwn ? 'you put' : 'the household puts';
  if (saved >= 1) lines.push({ mark: 'given', text: `Over ${next.from - from} years ${who} aside ${formatMoney(saved)}.` });
  else if (saved <= -1) lines.push({ mark: 'given', text: `Over ${next.from - from} years, ${formatMoney(-saved)} more goes out than comes in.` });

  const stageIndex = STAGES.indexOf(s.stage);
  for (const l of s.lasting) {
    if (!l.upkeep || (l.upkeepFrom && STAGES.findIndex((st) => st.id === l.upkeepFrom) > stageIndex)) continue;
    applyDelta(s, l.upkeep);
    lines.push({ mark: 'chosen', text: `${cap(l.label)}: ${arrows(l.upkeep)}.` });
  }

  if (roomUsed(s) > TUNING.room) {
    applyDelta(s, TUNING.strain);
    s.trace.strained++;
    lines.push({ mark: 'chosen', text: `You are carrying more than a life has room for: ${arrows(TUNING.strain)}.` });
  }

  if (s.stage.id === 'childhood') {
    applyDelta(s, { knowledge: TUNING.drift.school });
    lines.push({ mark: 'given', text: 'You go to primary school, like most children here: ▲ Knowledge.' });
  } else if (s.stage.id === 'adolescence' && s.flags.has('secondary')) {
    applyDelta(s, { knowledge: TUNING.drift.school });
    lines.push({ mark: 'chosen', text: 'You finish upper school: ▲ Knowledge.' });
  } else if (s.stage.id === 'adolescence' && s.flags.has('trade')) {
    applyDelta(s, { knowledge: 1 });
    lines.push({ mark: 'chosen', text: 'You have a trade in your hands now: ▲ Knowledge.' });
  }

  if (stageIndex < STAGES.findIndex((st) => st.id === TUNING.health.declineFrom) - 1 && s.stats.health < s.refHealth) {
    applyDelta(s, { health: TUNING.drift.youngMend });
    lines.push({ mark: 'given', text: 'You are young, and a young body mends: ▲ Health.' });
  }
  if (stageIndex >= STAGES.findIndex((st) => st.id === TUNING.health.declineFrom)) {
    applyDelta(s, { health: -1 });
    s.refHealth -= 1;
    lines.push({ mark: 'given', text: 'The years take their share: ▼ Health.' });
  }

  if (s.stats.bonds > 0) {
    applyDelta(s, { bonds: -TUNING.drift.bondsFade * (s.stats.bonds >= TUNING.drift.bondsWide ? 2 : 1) });
    lines.push({ mark: 'given', text: 'People move away, grow busy, grow old: ▼ Bonds.' });
  }

  const rest = TUNING.drift.joyRest;
  if (s.stats.joy !== rest) {
    const step = s.stats.joy > rest ? -1 : 1;
    s.stats.joy += step;
    lines.push({ mark: 'given', text: step < 0 ? 'What was new becomes ordinary: ▼ Joy.' : 'Time dulls what hurt: ▲ Joy.' });
  }

  for (const p of s.cast) {
    if (!p.alive || !p.present || p.dies >= next.from) continue;
    p.alive = false;
    const softened = s.stats.joy >= TUNING.softenAt;
    if (!softened) applyDelta(s, { joy: -1 });
    else s.trace.softened++;
    let text = `${p.name}, your ${p.role}, dies${softened ? '. Softened by Joy: you grieve, and you are not broken by it.' : ': ▼ Joy.'}`;
    if (p.role === 'mother' && lastingOf(s, 'care')) {
      s.lasting = s.lasting.filter((l) => l.kind !== 'care');
      text += ' The back room is empty.';
    }
    if (p.role === 'partner') s.lasting = s.lasting.filter((l) => l.kind !== 'partner');
    lines.push({ mark: 'happened', text });
    s.marks.push({ age: Math.max(from, Math.min(next.from - 1, Math.round(p.dies))), kind: 'happened', text: `${p.name}, your ${p.role}, dies.` });
  }

  const grown = person(s, 'child');
  if (next.id === 'later' && grown?.near) {
    grown.near = false;
    lines.push({ mark: 'given', text: `${grown.name} is grown and has a home of ${lastingOf(s, 'children')?.slots === 2 ? 'their own, like the others' : 'their own'} now.` });
  }

  if (next.id === 'young' && !s.onOwn) {
    const household = s.savings;
    s.savings = household > 0 ? household * TUNING.money.startShare : 0;
    s.onOwn = true;
    lines.push({ mark: 'given', text: `You are grown, and your money is your own now. You start out with ${formatMoney(s.savings)}; the rest stays with the household.` });
  }

  s.shown.delete('home:damaged');
  s.seenThisStage.clear();
  s.trace.seconds += TUNING.seconds.passage;
  const v = view(s, 'passage', `The years pass: ${from} to ${next.from}`, lines, changesSince(s, before));
  return v;
}

// ── Typical marks ──────────────────────────────────────────────

const typicalCache = new Map<string, Map<StageId, Typical>>();

const median = (xs: number[]) => {
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
};

/**
 * What a typical life from the same birth looks like at each stage: the median
 * of simulated lives that start the same way and choose at random.
 */
function typicalFor(s: State): Map<StageId, Typical> {
  const key = `${s.plan}|${s.country.id}|${s.sex}|${s.setting}|${s.wealth}`;
  const cached = typicalCache.get(key);
  if (cached) return cached;
  const runs: Summary[] = [];
  const snaps: State['trace']['stages'][] = [];
  for (let i = 0; i < TUNING.typicalLives; i++) {
    const rng = stream(`${key}#${i}`, 'typical-choices');
    const gen = life(`${key}#${i}`, { plan: s.plan, typical: false, birth: { country: s.country.id, sex: s.sex, setting: s.setting, wealth: s.wealth } }, snaps);
    let step = gen.next();
    while (!step.done) {
      const open = step.value.options?.map((o, n) => (o.open ? n : -1)).filter((n) => n >= 0);
      step = gen.next(open ? open[Math.floor(rng() * open.length)] : undefined);
    }
    runs.push(step.value);
  }
  const out = new Map<StageId, Typical>();
  const lifespan = median(runs.map((r) => r.deathAge));
  for (const stage of STAGES) {
    const at = snaps.map((list) => list.find((x) => x.stage === stage.id)).filter((x) => !!x);
    if (at.length === 0) continue;
    out.set(stage.id, {
      stats: { health: median(at.map((x) => x.stats.health)), bonds: median(at.map((x) => x.stats.bonds)), knowledge: median(at.map((x) => x.stats.knowledge)), joy: median(at.map((x) => x.stats.joy)) },
      savings: median(at.map((x) => x.savings)),
      lifespan,
    });
  }
  typicalCache.set(key, out);
  return out;
}

// ── One life ───────────────────────────────────────────────────

const wealthWords = ['one of the poorest households', 'a poor household', 'a middle-income household', 'a comfortable household', 'one of the richest households'];

function birthView(s: State): View {
  const family = s.cast.map((p) => `${p.name} (${p.role})`).join(', ');
  const m = moneyOf(s);
  return view(s, 'birth', `${s.name} ${s.family}`, [
    { mark: 'given', text: `You are born in ${s.setting === 'city' ? 'a city' : 'the countryside'} in ${s.country.name}, ${s.sex === 'female' ? 'a girl' : 'a boy'}, into ${wealthWords[s.wealth - 1]}. None of this was chosen.` },
    { text: `Home is ${homeText(s)}. With you: ${family}.` },
    { text: `You turn out ${s.traits.join(' and ')}, with a gift for ${s.aptitude}.` },
    { text: `The household lives on ${formatMoney(m.income)} a year for each person and has ${formatMoney(m.savings)} put by.` },
    { text: `Life expectancy in ${s.country.name} is about ${s.country.society.lifeExpectancy.value} years (${s.country.society.lifeExpectancy.source}).`, small: true },
    { text: 'The first years pass. You decide nothing before you are five.', small: true },
  ]);
}

function arrivalView(s: State): View {
  const t = s.country.texture;
  const rng = stream(s.seed, `texture:${s.stage.id}`);
  const who = s.cast.filter((p) => p.alive && p.present && p.near).map((p) => p.name);
  s.trace.seconds += TUNING.seconds.arrival;
  return view(s, 'arrival', s.stage.title, [
    { text: `You are ${s.age}. Home is ${homeText(s)}.${who.length ? ` With you: ${who.join(', ')}.` : ' You live alone.'}` },
    { text: `${cap(pick(rng, t.weather))}. ${cap(pick(rng, t.foods))}. ${cap(pick(rng, t.sounds))}.`, small: true },
  ]);
}

function endingViews(s: State): { keep: View | null; ending: (kept: Mark | null) => View } {
  const chosen = s.marks.filter((m) => m.kind === 'chosen');
  let keep: View | null = null;
  if (chosen.length > 0) {
    keep = view(s, 'keep', 'One moment to keep', [{ text: 'The life is over. Of everything you chose, one moment stays with you.' }]);
    keep.options = chosen.map((m, i) => ({ id: String(i), label: `Age ${m.age}: ${m.text}`, open: true, reason: null, source: null, tags: [], detail: [], preview: {}, lasts: false }));
  }
  const ending = (kept: Mark | null): View => {
    const typical = s.typical?.get(s.stage.id) ?? null;
    const expected = Math.round(expectedAge(s));
    const diff = s.dead!.age - expected;
    const lines: Line[] = [
      { text: `${s.name} ${s.family} lived ${s.dead!.age === 0 ? 'less than a year' : s.dead!.age === 1 ? '1 year' : `${s.dead!.age} years`}. ${s.dead!.cause}` },
      { text: `Life expectancy for a ${s.sex === 'female' ? 'girl' : 'boy'} born in ${s.country.name} is ${expected} years. Yours was ${diff === 0 ? 'exactly that' : `${Math.abs(diff)} ${Math.abs(diff) === 1 ? 'year' : 'years'} ${diff > 0 ? 'longer' : 'shorter'}`}.` },
    ];
    if (!s.dead!.chosen) {
      const cause = drawCause(s.country.iso3, s.sex, s.dead!.age, stream(s.seed, 'cause'));
      lines.push({ text: `Cause, drawn from what ${s.sex === 'female' ? 'women and girls' : 'men and boys'} of that age die of in ${s.country.name}: ${cause.toLowerCase()}.` });
    }
    if (typical) {
      const more = (k: StatKey) => (s.stats[k] > typical.stats[k] ? 'more' : s.stats[k] < typical.stats[k] ? 'less' : null);
      const parts: string[] = [];
      if (more('bonds')) parts.push(`${more('bonds') === 'more' ? 'more' : 'fewer'} people around you`);
      if (Math.abs(s.savings - typical.savings) > 0.1 * baseIncome(s.country)) parts.push(`${s.savings > typical.savings ? 'more' : 'less'} money`);
      if (more('knowledge')) parts.push(`${more('knowledge')} learning`);
      if (more('joy')) parts.push(`${more('joy')} joy`);
      if (parts.length) lines.push({ text: `Compared with a typical life from the same start, you ended with ${parts.join(', ')}.` });
    }
    const around = s.cast.filter((p) => p.alive && p.present);
    const remembered = around.map((p) => `${p.name} (${p.role})`);
    if (s.flags.has('taught')) remembered.push('the young people you taught');
    if (s.flags.has('took-in')) remembered.push('the child you took in');
    if (s.flags.has('gave')) remembered.push('the one whose schooling you paid for');
    lines.push({ text: remembered.length && s.stats.bonds > 2 ? `Remembered by: ${remembered.join(', ')}.` : 'Remembered by a few neighbours, for a while.' });
    if (kept) lines.push({ text: `The moment you kept: age ${kept.age}, ${kept.text}` });
    lines.push({ text: 'What was given, what happened and what you chose:', small: true });
    for (const m of s.marks) lines.push({ mark: m.kind, text: `Age ${m.age}: ${m.text}` });
    const soc = s.country.society;
    const sources = new Set([soc.lifeExpectancy.source, soc.secondaryCompletion[s.sex].source, soc.womenInPaidWork.source, s.country.economy.pension.source]);
    lines.push({ text: `Sources: ${[...sources].join('; ')}. ${DATA_NOTE} Money amounts are scaled by GDP per person at purchasing power parity and by each fifth's share of income (World Bank WDI); they are not measured earnings. Age at death is drawn from the country's life table (UN World Population Prospects 2024) and moved by Health; causes of death are from the WHO Global Health Estimates 2019.`, small: true });
    s.trace.seconds += TUNING.seconds.ending;
    return view(s, 'ending', `A life, ${s.dead!.age} years`, lines);
  };
  return { keep, ending };
}

/**
 * Plays one life as a sequence of screens. Each `next(n)` answers the screen
 * before it: the index of the chosen card for a decision, nothing otherwise.
 * The same seed and the same answers always give the same life.
 */
export function* life(seedText: string, opts: LifeOptions = {}, snapshots?: State['trace']['stages'][]): Generator<View, Summary, number | undefined> {
  const s = born(seedText, opts);
  if (opts.typical !== false) s.typical = typicalFor(s);
  s.marks.push({ age: 0, kind: 'given', text: `Born in ${s.setting === 'city' ? 'a city' : 'the countryside'} in ${s.country.name}, into ${wealthWords[s.wealth - 1]}.` });
  yield birthView(s);

  outer: for (let i = 0; i < STAGES.length; i++) {
    const stage = STAGES[i];
    if (i === 0 && s.tableAge < stage.from) {
      // The life tables hold the deaths of small children too. These lives end before any choice.
      s.trace.stages.push({ stage: stage.id, stats: { ...s.stats }, savings: s.savings });
      die(s, s.tableAge, 'You died before you were old enough to choose anything.');
      break;
    }
    if (i === 0) s.age = stage.from;
    s.stage = stage;
    s.trace.stages.push({ stage: stage.id, stats: { ...s.stats }, savings: s.savings });
    if (fatedAge(s) < s.age) {
      die(s, s.age, 'You died young.');
      break;
    }
    yield arrivalView(s);

    const slots = PLANS[s.plan][stage.id];
    const ages = slotAges(stage, slots.length);
    for (let n = 0; n < slots.length; n++) {
      if (fatedAge(s) < ages[n]) {
        die(s, Math.max(s.age + 1, fatedAge(s)), deathLine(s));
        break outer;
      }
      advance(s, ages[n]);
      const crisis = crisisFor(s);
      const def = crisis ?? drawDecision(s, slots[n], n);
      if (!def) continue;
      if (crisis) s.trace.crises++;
      s.seenThisStage.add(def.id);
      if (!def.again && def.type !== 'crisis') s.seen.add(def.id);

      // A world event lands before anyone chooses.
      const before = snapshot(s);
      const lines: Line[] = [{ text: fill(s, def.text) }];
      if (def.blow) {
        const by = def.blow.softenedBy;
        const strong = by === 'money' ? s.savings >= TUNING.money.softenAt * baseIncome(s.country) : s.stats[by] >= TUNING.softenAt;
        const hit: Delta = { ...def.blow.effects };
        if (strong) {
          for (const k of STAT_KEYS) if (hit[k]) hit[k] = -Math.floor(Math.abs(hit[k]!) / 2);
          if (hit.money) hit.money = hit.money / 2;
          lines.push({ mark: 'happened', text: def.blow.soft, small: true });
          s.trace.softened++;
        }
        applyDelta(s, hit);
      }
      s.overlay = def.shows ?? [];
      for (const id of s.overlay) if (ELEMENTS[id].kind === 'home') s.shown.add(id);
      s.overlay = s.overlay.filter((id) => ELEMENTS[id].kind !== 'home');
      const dealt = dealOptions(s, def, stream(s.seed, `deal:${def.id}:${s.age}`));
      const asked = view(s, 'decision', fill(s, def.title), lines, changesSince(s, before));
      asked.decision = { id: def.id, type: def.type };
      asked.options = dealt.map((d) => d.view);
      const answer = yield asked;
      const chosen = dealt[answer ?? -1];
      if (!chosen) throw new Error(`Decision "${def.id}" needs the index of a card, got ${answer}`);
      if (!chosen.view.open) throw new Error(`Card "${chosen.def.id}" of "${def.id}" is not open: ${chosen.view.reason}`);

      // The choice plays out.
      const after = snapshot(s);
      const o = chosen.def;
      const cost = costOf(s, o);
      s.savings -= cost;
      const won = !o.gamble || stream(s.seed, `gamble:${def.id}:${s.age}`)() < oddsOf(s, o);
      const outcome: Outcome = won ? o : o.gamble!.lose;
      applyOutcome(s, outcome);
      const shown: Line[] = [{ mark: 'chosen', text: fill(s, outcome.result) }];
      if (won && o.price) shown.push({ text: fill(s, o.price), small: true });
      if (cost > 0) shown.push({ text: `It cost ${formatMoney(cost)}.`, small: true });
      if (o.lean && def.type === 'everyday') {
        s.leans[o.lean]++;
        if (s.leans[o.lean] === TUNING.habitAfter) {
          const habit = HABITS[o.lean];
          addLasting(s, { ...habit, kind: `habit:${o.lean}` });
          s.trace.habits++;
          shown.push({ mark: 'chosen', text: `${habit.line} From now on, each time the years pass: ${arrows(habit.upkeep ?? {})}${habit.money ? ', and a little more money put by' : ''}.` });
        }
      }
      const event = def.type === 'event' || def.type === 'crisis';
      s.marks.push({ age: s.age, kind: event ? 'happened' : 'chosen', text: event ? `${fill(s, def.title)}. You chose: ${chosen.view.label}.` : `${chosen.view.label}.`, decision: def.id });
      s.trace.decisions.push({ id: def.id, type: def.type, stage: stage.id, age: s.age, option: o.id, offered: dealt.length, closed: dealt.filter((d) => !d.view.open).length });
      s.trace.seconds += TUNING.seconds[def.type];
      s.overlay = [];
      if (!won && o.fatal) {
        die(s, s.age, fill(s, outcome.result), true);
        break outer;
      }
      yield view(s, 'result', fill(s, def.title), shown, changesSince(s, after));
    }

    const next = STAGES[i + 1];
    if (next) {
      if (fatedAge(s) < next.from) {
        die(s, Math.max(s.age + 1, fatedAge(s)), deathLine(s));
        break;
      }
      yield passage(s, next);
    } else {
      die(s, Math.max(s.age + 1, fatedAge(s)), deathLine(s));
    }
  }

  s.marks.push({ age: s.dead!.age, kind: 'happened', text: s.dead!.cause });
  const { keep, ending } = endingViews(s);
  let kept: Mark | null = null;
  if (keep) {
    const answer = yield keep;
    const chosen = s.marks.filter((m) => m.kind === 'chosen');
    kept = chosen[answer ?? 0] ?? chosen[0];
  }
  yield ending(kept);
  snapshots?.push(s.trace.stages);

  return {
    seed: s.seed,
    country: s.country.id,
    sex: s.sex,
    setting: s.setting,
    wealth: s.wealth,
    deathAge: s.dead!.age,
    expected: Math.round(expectedAge(s)),
    cause: s.dead!.cause,
    stats: { ...s.stats },
    savings: s.savings,
    decisions: s.trace.decisions,
    crises: s.trace.crises,
    strained: s.trace.strained,
    softened: s.trace.softened,
    habits: s.trace.habits,
    seconds: s.trace.seconds,
    kept: kept?.text ?? null,
  };
}

function deathLine(s: State): string {
  const near = s.cast.filter((p) => p.alive && p.present && p.role !== 'grandmother').map((p) => p.name);
  const where = s.place === 'abroad' ? `far from ${s.country.name}` : 'at home';
  if (near.length === 0 || s.stats.bonds <= 2) return `You died ${where}, and it was some days before anyone knew.`;
  return `You died ${where}. ${near.slice(0, 2).join(' and ')} ${near.length === 1 ? 'was' : 'were'} there.`;
}

/** A life held open for a player: look at `view`, then `choose` or `next`. */
export class Session {
  view: View | null = null;
  summary: Summary | null = null;
  private gen: Generator<View, Summary, number | undefined>;

  constructor(seed: string, opts: LifeOptions = {}) {
    this.gen = life(seed, opts);
    this.step(undefined);
  }

  private step(answer: number | undefined) {
    const r = this.gen.next(answer);
    if (r.done) {
      this.view = null;
      this.summary = r.value;
    } else {
      this.view = r.value;
    }
  }

  get needsChoice(): boolean {
    return !!this.view?.options;
  }

  next() {
    if (this.needsChoice) throw new Error('This screen needs a choice.');
    this.step(undefined);
  }

  choose(index: number) {
    if (!this.needsChoice) throw new Error('There is nothing to choose on this screen.');
    this.step(index);
  }
}

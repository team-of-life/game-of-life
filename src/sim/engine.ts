import { DATA_NOTE } from './countries';
import { castMember, createLife, SCENE_AGE, stagesFor } from './life';
import { home, householdPhrase, schoolOdds } from './odds';
import { pick, stream, weighted } from './rng';
import { SCENES, type SceneDef } from './scenes';
import type { ChoiceView, Ending, Life, Memory, StageDef, StageRecord, StageView, WorldEventKind } from './types';

export class LockedChoiceError extends Error {
  constructor(public readonly choiceId: string, reason: string) {
    super(`Choice "${choiceId}" is not open to this life: ${reason}`);
  }
}

export class StageOrderError extends Error {}

export function currentStage(life: Life): StageDef | null {
  const stages = stagesFor(life);
  const done = life.history.length;
  if (done > 0 && !life.history[done - 1].kept) return null;
  return stages[done] ?? null;
}

export function isOver(life: Life): boolean {
  return life.history.length >= stagesFor(life).length && (life.history.length === 0 || !!life.history[life.history.length - 1].kept);
}

function drawScene(life: Life, stage: StageDef): SceneDef {
  const pool = SCENES.filter((s) => s.stage === stage.id && (!s.when || s.when(life)));
  if (pool.length === 0) throw new Error(`No scene for stage ${stage.id}`);
  return weighted(stream(life.seed, `scene:${stage.id}`), pool, (s) => s.weight?.(life) ?? 1);
}

const EVENT_ORDER: WorldEventKind[] = ['drought', 'flood', 'storm', 'earthquake', 'epidemic', 'currency', 'coup', 'unrest', 'boom', 'election'];

export function drawEvent(life: Life, stage: StageDef): WorldEventKind | null {
  const rng = stream(life.seed, `event:${stage.id}`);
  const span = Math.min(stage.to, life.deathAge) - stage.from + 1;
  for (const kind of EVENT_ORDER) {
    const rate = life.country.eventsPerDecade[kind] ?? 0;
    const roll = rng();
    if (kind === 'election' || life.history.some((h) => h.event === kind)) continue;
    if (roll < Math.min(0.45, (rate * span) / 10)) return kind;
  }
  return null;
}

function eventText(life: Life, kind: WorldEventKind, year: number): string {
  const c = life.country;
  const h = home(life);
  switch (kind) {
    case 'drought':
      return `In ${year} the rain did not come. ${life.setting === 'countryside' ? 'The crops failed and the well went dry.' : 'Food prices doubled at the market.'}`;
    case 'flood':
      return `In ${year} the water rose. It came into ${h} up to the height of a child.`;
    case 'storm':
      return `In ${year} a storm tore across the ${c.geography.coastal ? 'coast' : 'plains'}. The power was out for nine days.`;
    case 'earthquake':
      return `In ${year} the ground shook. The cracks in the wall never closed.`;
    case 'epidemic':
      return `In ${year} a new illness spread. Schools closed and the streets went quiet for months.`;
    case 'currency':
      return `In ${year} money lost half its worth in a season. Savings became paper.`;
    case 'coup':
      return `In ${year} soldiers appeared on television and the same music played all day. Life went on, more carefully.`;
    case 'unrest':
      return `In ${year} there were protests, then curfews. People argued about it at every table.`;
    case 'boom':
      return `In ${year} there was work everywhere. New buildings rose where fields had been.`;
    case 'election':
      return `In ${year} there was an election.`;
  }
}

function interlude(life: Life, stage: StageDef): string[] {
  const rng = stream(life.seed, `texture:${stage.id}`);
  const t = life.country.texture;
  const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
  const lines = [`${cap(pick(rng, t.weather))}. ${cap(pick(rng, t.foods))}. ${cap(pick(rng, t.sounds))}.`];
  const gm = castMember(life, 'grandmother');
  if (gm && stage.id === 'childhood' && rng() < 0.5) lines.push(`${gm.name}, your grandmother, died the winter you turned seven.`);
  const sib = castMember(life, 'sibling');
  if (sib && stage.id === 'coming') {
    const line = { stays: 'still lives at home', leaves: 'has gone to work far away', struggles: 'is having a hard time', prospers: 'is doing well, and everyone says so' }[sib.fate];
    lines.push(`${sib.name}, your ${sib.offset < 0 ? 'older' : 'younger'} sibling, ${line}.`);
  }
  return lines;
}

function toChoiceView(life: Life, c: SceneDef['choices'][number]): ChoiceView {
  const lock = c.lock?.(life) ?? null;
  return {
    id: c.id,
    label: c.label(life),
    locked: !!lock,
    reason: lock?.reason ?? null,
    why: lock?.why ?? c.why?.(life) ?? null,
  };
}

export function viewStage(life: Life): StageView | null {
  const stage = currentStage(life);
  if (!stage) return null;
  const age = SCENE_AGE[stage.id];
  const scene = drawScene(life, stage);
  const kind = drawEvent(life, stage);
  return {
    stage,
    age,
    year: life.bornYear + age,
    interlude: interlude(life, stage),
    event: kind ? { kind, text: eventText(life, kind, life.bornYear + stage.from + Math.floor(stream(life.seed, `event-year:${stage.id}`)() * (age - stage.from + 1))) } : null,
    scene: { id: scene.id, title: scene.title(life), text: scene.text(life), choices: scene.choices.map((c) => toChoiceView(life, c)) },
  };
}

/** Plays one choice. Returns a new life; the old one is never changed. */
export function choose(life: Life, choiceId: string): { life: Life; outcome: string; offered: Memory[] } {
  const stage = currentStage(life);
  if (!stage) throw new StageOrderError('Keep a memory before moving on, or the life is over.');
  const scene = drawScene(life, stage);
  const def = scene.choices.find((c) => c.id === choiceId);
  if (!def) throw new Error(`Unknown choice "${choiceId}" in scene "${scene.id}"`);
  const lock = def.lock?.(life);
  if (lock) throw new LockedChoiceError(choiceId, lock.reason);

  const view = viewStage(life)!;
  const result = def.outcome(life);
  const offered = memoriesFor(life, stage, result.text, view);
  const record: StageRecord = {
    stage: stage.id,
    age: view.age,
    sceneId: scene.id,
    choiceId,
    outcome: result.text,
    event: view.event?.kind ?? null,
    offered,
    kept: null,
  };
  const next: Life = {
    ...life,
    place: result.place ?? life.place,
    flags: [...life.flags, ...(result.flags ?? []).filter((f) => !life.flags.includes(f))],
    history: [...life.history, record],
  };
  return { life: next, outcome: result.text, offered };
}

function memoriesFor(life: Life, stage: StageDef, outcome: string, view: StageView): Memory[] {
  const rng = stream(life.seed, `memory:${stage.id}`);
  const people = life.cast.filter((p) => p.present && (p.role !== 'grandmother' || stage.id === 'early'));
  const p = pick(rng, people);
  const personLine = {
    curious: `${p.name} asking you questions no one else thought to ask`,
    stubborn: `${p.name} refusing to give up an argument, even when wrong`,
    gentle: `${p.name}'s hand on your back when you could not sleep`,
    restless: `${p.name} pacing the room on a hot night, full of plans`,
    watchful: `${p.name} noticing you were sad before you said a word`,
    funny: `${p.name} making you laugh until you could not breathe`,
    proud: `${p.name} wearing their best clothes for no reason at all`,
    patient: `${p.name} waiting for you, again, without complaint`,
  }[p.trait];
  const second: Memory = view.event
    ? { id: `${stage.id}-world`, kind: 'world', text: view.event.text }
    : { id: `${stage.id}-texture`, kind: 'texture', text: view.interlude[0] };
  return [
    { id: `${stage.id}-choice`, kind: 'choice', text: outcome },
    second,
    { id: `${stage.id}-person`, kind: 'person', text: `${personLine[0].toUpperCase()}${personLine.slice(1)}.` },
  ];
}

/** Keeps exactly one of the three moments offered at the latest stage. */
export function keep(life: Life, memoryId: string): Life {
  const last = life.history[life.history.length - 1];
  if (!last || last.kept) throw new StageOrderError('There is no moment waiting to be kept.');
  const memory = last.offered.find((m) => m.id === memoryId);
  if (!memory) throw new Error(`Memory "${memoryId}" was not offered at this stage.`);
  return { ...life, history: [...life.history.slice(0, -1), { ...last, kept: memory }] };
}

const has = (l: Life, f: string) => l.flags.includes(f);

export function ending(life: Life): Ending {
  const age = life.deathAge;
  const le = life.country.society.lifeExpectancy.value;
  const placeLine = { home: `close to where you were born`, city: `in the city`, abroad: `far from ${life.country.name}` }[life.place];
  const shape =
    age < 45
      ? 'A short life'
      : has(life, 'abroad')
        ? 'A life in two places'
        : has(life, 'rooted') || life.place === 'home'
          ? 'A rooted life'
          : age >= le + 8
            ? 'A long life'
            : 'A life on the move';

  const remembered: string[] = [];
  if (has(life, 'children')) remembered.push(has(life, 'big-family') ? 'your children and their children' : 'your daughter');
  const friend = castMember(life, 'friend');
  if (friend && (has(life, 'reunited') || has(life, 'friend-close'))) remembered.push(friend.name);
  const sib = castMember(life, 'sibling');
  if (sib && sib.offset > 0) remembered.push(`${sib.name}, your younger sibling`);
  if (has(life, 'carer') || has(life, 'brought-mother')) remembered.push('the neighbours who saw you care for your mother');
  if (remembered.length === 0) remembered.push('a few neighbours, for a while');

  const lines = [
    `You were born in ${life.setting === 'city' ? 'a city' : 'the countryside'} in ${life.country.name} in ${life.bornYear}, into ${householdPhrase(life)}.`,
    `You died at ${age}, in ${life.bornYear + age}, ${placeLine}. Life expectancy where you were born was about ${le}.`,
  ];
  if (has(life, 'secondary')) lines.push(`You finished upper school, which your odds put at about ${Math.round(schoolOdds(life))}%.`);
  else lines.push(`You did not finish upper school; from where you started, the odds were about ${Math.round(schoolOdds(life))}%.`);

  const sources = new Set<string>();
  const s = life.country.society;
  [s.secondaryCompletion.female, s.womenInPaidWork, s.lifeExpectancy, s.childrenPerWoman, life.country.economy.pension].forEach((x) => sources.add(x.source));
  sources.add(DATA_NOTE);

  return {
    age,
    year: life.bornYear + age,
    shape,
    lines,
    kept: life.history.filter((h) => h.kept).map((h) => h.kept!),
    rememberedBy: remembered,
    sameSecond: sameSecond(life),
    sources: [...sources],
  };
}

/** Three babies born the same second, each a full life from the same lottery. */
export function sameSecond(life: Life): Ending['sameSecond'] {
  return [1, 2, 3].map((n) => {
    const other = createLife(`${life.seed}#${n}`);
    const school = other.luck.school * 100 <= schoolOdds(other);
    const line = `${other.setting === 'city' ? 'City' : 'Countryside'}, ${['poorest fifth', 'poor', 'middle-income', 'comfortable', 'richest fifth'][other.wealth - 1]}. ${school ? 'Finished upper school.' : 'Left school early.'} Lived to ${other.deathAge}.`;
    return { name: `${other.given} ${other.family}`, country: other.country.name, line };
  });
}

export function describeBirth(life: Life): string {
  return `${life.given} ${life.family}. Born ${life.bornYear} in ${life.setting === 'city' ? 'a city' : 'the countryside'} in ${life.country.name}, ${life.sex === 'female' ? 'a girl' : 'a boy'}, into ${['the poorest fifth of households', 'a poor household', 'a middle-income household', 'a comfortable household', 'the richest fifth of households'][life.wealth - 1]}. Home is ${home(life)}.`;
}

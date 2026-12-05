import { CAUSE_TH, drawCause, real, sexKey } from './realdata';
import { DATA_NOTE } from './countries';
import { tx } from './i18n';
import { castMember, createLife, SCENE_AGE, stagesFor } from './life';
import { home, householdPhrase, schoolOdds } from './odds';
import { pick, stream, weighted } from './rng';
import { SCENES, type SceneDef } from './scenes';
import { noun } from './th-nouns';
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
      return tx(
        `In ${year} the rain did not come. ${life.setting === 'countryside' ? 'The crops failed and the well went dry.' : 'Food prices doubled at the market.'}`,
        `ปี ${year} ฝนไม่ตกเลย ${life.setting === 'countryside' ? 'พืชผลเสียหาย บ่อน้ำแห้งขอด' : 'ราคาอาหารในตลาดพุ่งขึ้นเท่าตัว'}`,
      );
    case 'flood':
      return tx(`In ${year} the water rose. It came into ${h} up to the height of a child.`, `ปี ${year} น้ำขึ้นสูง ไหลเข้ามาใน${h}จนท่วมสูงเท่าตัวเด็ก`);
    case 'storm':
      return tx(
        `In ${year} a storm tore across the ${c.geography.coastal ? 'coast' : 'plains'}. The power was out for nine days.`,
        `ปี ${year} พายุพัดกระหน่ำไปทั่ว${c.geography.coastal ? 'ชายฝั่ง' : 'ที่ราบ'} ไฟฟ้าดับอยู่ 9 วัน`,
      );
    case 'earthquake':
      return tx(`In ${year} the ground shook. The cracks in the wall never closed.`, `ปี ${year} แผ่นดินไหว รอยร้าวบนผนังไม่เคยปิดสนิทอีกเลย`);
    case 'epidemic':
      return tx(`In ${year} a new illness spread. Schools closed and the streets went quiet for months.`, `ปี ${year} โรคใหม่แพร่ระบาด โรงเรียนปิด ถนนเงียบงันไปหลายเดือน`);
    case 'currency':
      return tx(`In ${year} money lost half its worth in a season. Savings became paper.`, `ปี ${year} เงินเสื่อมค่าลงครึ่งหนึ่งภายในฤดูเดียว เงินเก็บกลายเป็นแค่กระดาษ`);
    case 'coup':
      return tx(
        `In ${year} soldiers appeared on television and the same music played all day. Life went on, more carefully.`,
        `ปี ${year} ทหารออกมาพูดทางโทรทัศน์ แล้วเพลงเดิมก็เปิดวนทั้งวัน ชีวิตยังดำเนินต่อไป อย่างระวังตัวมากขึ้น`,
      );
    case 'unrest':
      return tx(`In ${year} there were protests, then curfews. People argued about it at every table.`, `ปี ${year} เกิดการประท้วง ตามมาด้วยเคอร์ฟิว ผู้คนถกเถียงเรื่องนี้กันทุกวงข้าว`);
    case 'boom':
      return tx(`In ${year} there was work everywhere. New buildings rose where fields had been.`, `ปี ${year} งานมีอยู่ทุกหนแห่ง ตึกใหม่ผุดขึ้นบนที่ที่เคยเป็นทุ่งนา`);
    case 'election':
      return tx(`In ${year} there was an election.`, `ปี ${year} มีการเลือกตั้ง`);
  }
}

function interlude(life: Life, stage: StageDef): string[] {
  const rng = stream(life.seed, `texture:${stage.id}`);
  const t = life.country.texture;
  const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
  // Draw first, then phrase: the RNG sequence must not depend on the language.
  const weather = pick(rng, t.weather);
  const food = pick(rng, t.foods);
  const sound = pick(rng, t.sounds);
  const lines = [tx(`${cap(weather)}. ${cap(food)}. ${cap(sound)}.`, `${noun(weather)} ${noun(food)} ${noun(sound)}`)];
  const gm = castMember(life, 'grandmother');
  if (gm && stage.id === 'childhood' && rng() < 0.5) lines.push(tx(`${gm.name}, your grandmother, died the winter you turned seven.`, `${gm.name} ยายของคุณ จากไปในฤดูหนาวปีที่คุณอายุ 7 ขวบ`));
  const sib = castMember(life, 'sibling');
  if (sib && stage.id === 'coming') {
    const line = {
      stays: tx('still lives at home', 'ยังอยู่บ้านหลังเดิม'),
      leaves: tx('has gone to work far away', 'ไปทำงานไกลบ้าน'),
      struggles: tx('is having a hard time', 'กำลังเจอช่วงเวลาที่ยากลำบาก'),
      prospers: tx('is doing well, and everyone says so', 'ไปได้สวย ใครๆ ก็พูดถึง'),
    }[sib.fate];
    lines.push(tx(`${sib.name}, your ${sib.offset < 0 ? 'older' : 'younger'} sibling, ${line}.`, `${sib.name} ${sib.offset < 0 ? 'พี่' : 'น้อง'}ของคุณ ${line}`));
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
  const n = p.name;
  const personEn = {
    curious: `${n} asking you questions no one else thought to ask`,
    stubborn: `${n} refusing to give up an argument, even when wrong`,
    gentle: `${n}'s hand on your back when you could not sleep`,
    restless: `${n} pacing the room on a hot night, full of plans`,
    watchful: `${n} noticing you were sad before you said a word`,
    funny: `${n} making you laugh until you could not breathe`,
    proud: `${n} wearing their best clothes for no reason at all`,
    patient: `${n} waiting for you, again, without complaint`,
  }[p.trait];
  const personTh = {
    curious: `${n} ถามคำถามที่ไม่มีใครคิดจะถามคุณ`,
    stubborn: `${n} ไม่ยอมเลิกเถียง แม้ตัวเองจะเป็นฝ่ายผิด`,
    gentle: `มือของ ${n} ที่วางบนหลังคุณในคืนที่คุณนอนไม่หลับ`,
    restless: `${n} เดินไปมาในห้องคืนที่อากาศร้อน หัวเต็มไปด้วยแผนการ`,
    watchful: `${n} รู้ว่าคุณเศร้าตั้งแต่ก่อนคุณจะเอ่ยปากสักคำ`,
    funny: `${n} ทำให้คุณหัวเราะจนหายใจไม่ทัน`,
    proud: `${n} แต่งชุดที่ดีที่สุดโดยไม่มีเหตุผลอะไรเลย`,
    patient: `${n} รอคุณอยู่อีกครั้ง โดยไม่บ่นสักคำ`,
  }[p.trait];
  const second: Memory = view.event
    ? { id: `${stage.id}-world`, kind: 'world', text: view.event.text }
    : { id: `${stage.id}-texture`, kind: 'texture', text: view.interlude[0] };
  return [
    { id: `${stage.id}-choice`, kind: 'choice', text: outcome },
    second,
    { id: `${stage.id}-person`, kind: 'person', text: tx(`${personEn[0].toUpperCase()}${personEn.slice(1)}.`, personTh) },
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
  const le = Math.round(real(life.country.iso3)[sexKey(life.sex)].e0 * 10) / 10;
  const causeEn = drawCause(life.country.iso3, life.sex, age, stream(life.seed, 'cause'));
  const cause = tx(causeEn, CAUSE_TH[causeEn] ?? causeEn);
  const placeLine = {
    home: tx(`close to where you were born`, 'ใกล้กับที่ที่คุณเกิด'),
    city: tx(`in the city`, 'ในเมือง'),
    abroad: tx(`far from ${life.country.name}`, `ไกลจาก${life.country.name}`),
  }[life.place];
  const shape =
    age < 45
      ? tx('A short life', 'ชีวิตที่สั้น')
      : has(life, 'abroad')
        ? tx('A life in two places', 'ชีวิตในสองแผ่นดิน')
        : has(life, 'rooted') || life.place === 'home'
          ? tx('A rooted life', 'ชีวิตที่หยั่งรากอยู่กับที่')
          : age >= le + 8
            ? tx('A long life', 'ชีวิตที่ยืนยาว')
            : tx('A life on the move', 'ชีวิตที่ไม่เคยหยุดเดินทาง');

  const remembered: string[] = [];
  if (has(life, 'children')) remembered.push(has(life, 'big-family') ? tx('your children and their children', 'ลูกๆ และหลานๆ ของคุณ') : tx('your daughter', 'ลูกสาวของคุณ'));
  const friend = castMember(life, 'friend');
  if (friend && (has(life, 'reunited') || has(life, 'friend-close'))) remembered.push(friend.name);
  const sib = castMember(life, 'sibling');
  if (sib && sib.offset > 0) remembered.push(tx(`${sib.name}, your younger sibling`, `${sib.name} น้องของคุณ`));
  if (has(life, 'carer') || has(life, 'brought-mother')) remembered.push(tx('the neighbours who saw you care for your mother', 'เพื่อนบ้านที่เคยเห็นคุณดูแลแม่'));
  if (remembered.length === 0) remembered.push(tx('a few neighbours, for a while', 'เพื่อนบ้านไม่กี่คน อยู่ได้พักหนึ่ง'));

  const odds = Math.round(schoolOdds(life));
  const lines = [
    tx(
      `You were born in ${life.setting === 'city' ? 'a city' : 'the countryside'} in ${life.country.name} in ${life.bornYear}, into ${householdPhrase(life)}.`,
      `คุณเกิดปี ${life.bornYear} ใน${life.setting === 'city' ? 'เมืองแห่งหนึ่ง' : 'ชนบท'}ของ${life.country.name} ใน${householdPhrase(life)}`,
    ),
    tx(
      `You died at ${age}, in ${life.bornYear + age}, ${placeLine}. Life expectancy where you were born was about ${le}.`,
      `คุณจากไปเมื่ออายุ ${age} ปี ในปี ${life.bornYear + age} ${placeLine} อายุคาดเฉลี่ยของที่ที่คุณเกิดอยู่ที่ราว ${le} ปี`,
    ),
    tx(
      `The cause was ${causeEn.toLowerCase()}, drawn from the WHO record of how people of your age and sex die in ${life.country.name}.`,
      `สาเหตุคือ${cause} สุ่มจากข้อมูลของ WHO ว่าคนเพศและวัยเดียวกับคุณใน${life.country.name}เสียชีวิตด้วยสาเหตุใด`,
    ),
  ];
  if (has(life, 'secondary')) lines.push(tx(`You finished upper school, which your odds put at about ${odds}%.`, `คุณเรียนจบมัธยมปลาย ซึ่งโอกาสของคุณอยู่ที่ราว ${odds}%`));
  else lines.push(tx(`You did not finish upper school; from where you started, the odds were about ${odds}%.`, `คุณไม่ได้เรียนจบมัธยมปลาย จากจุดที่คุณเริ่มต้น โอกาสมีอยู่ราว ${odds}%`));

  const sources = new Set<string>();
  const s = life.country.society;
  [s.secondaryCompletion.female, s.womenInPaidWork, s.lifeExpectancy, s.childrenPerWoman, life.country.economy.pension].forEach((x) => sources.add(x.source));
  sources.add('WHO Global Health Estimates 2019 (causes of death)');
  sources.add(DATA_NOTE);

  return {
    age,
    cause,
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
    const line = tx(
      `${other.setting === 'city' ? 'City' : 'Countryside'}, ${['poorest fifth', 'poor', 'middle-income', 'comfortable', 'richest fifth'][other.wealth - 1]}. ${school ? 'Finished upper school.' : 'Left school early.'} Lived to ${other.deathAge}.`,
      `${other.setting === 'city' ? 'ในเมือง' : 'ชนบท'} ${['ครอบครัวจนที่สุดหนึ่งในห้า', 'ครอบครัวยากจน', 'ครอบครัวรายได้ปานกลาง', 'ครอบครัวมีอันจะกิน', 'ครอบครัวรวยที่สุดหนึ่งในห้า'][other.wealth - 1]} ${school ? 'เรียนจบมัธยมปลาย' : 'ออกจากโรงเรียนก่อนจบ'} มีชีวิตอยู่จนอายุ ${other.deathAge} ปี`,
    );
    return { name: `${other.given} ${other.family}`, country: other.country.name, line };
  });
}

export function describeBirth(life: Life): string {
  return tx(
    `${life.given} ${life.family}. Born ${life.bornYear} in ${life.setting === 'city' ? 'a city' : 'the countryside'} in ${life.country.name}, ${life.sex === 'female' ? 'a girl' : 'a boy'}, into ${['the poorest fifth of households', 'a poor household', 'a middle-income household', 'a comfortable household', 'the richest fifth of households'][life.wealth - 1]}. Home is ${home(life)}.`,
    `${life.given} ${life.family} เกิดปี ${life.bornYear} ใน${life.setting === 'city' ? 'เมืองแห่งหนึ่ง' : 'ชนบท'}ของ${life.country.name} เป็น${life.sex === 'female' ? 'เด็กผู้หญิง' : 'เด็กผู้ชาย'}ใน${['ครอบครัวกลุ่มที่จนที่สุดหนึ่งในห้า', 'ครอบครัวยากจน', 'ครอบครัวรายได้ปานกลาง', 'ครอบครัวที่มีอันจะกิน', 'ครอบครัวกลุ่มที่รวยที่สุดหนึ่งในห้า'][life.wealth - 1]} บ้านคือ${home(life)}`,
  );
}

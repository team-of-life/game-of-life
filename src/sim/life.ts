import { COUNTRIES } from './countries';
import { tx } from './i18n';
import { boyShare, drawDeathAge } from './realdata';
import { normalizeSeed, pick, pickDistinct, stream, weighted, type Rng } from './rng';
import type { Aptitude, Country, Life, Person, Role, Sex, StageDef, Trait, Wealth } from './types';

export const BORN_YEAR = 2026;
export const MIN_DEATH_AGE = 22;

export const STAGES: StageDef[] = [
  { id: 'early', get title() { return tx('Early years', 'ปีแรกของชีวิต'); }, from: 0, to: 5 },
  { id: 'childhood', get title() { return tx('Childhood', 'วัยเด็ก'); }, from: 6, to: 12 },
  { id: 'youth', get title() { return tx('Youth', 'วัยรุ่น'); }, from: 13, to: 17 },
  { id: 'coming', get title() { return tx('Coming of age', 'ก้าวเข้าสู่วัยผู้ใหญ่'); }, from: 18, to: 24 },
  { id: 'adult', get title() { return tx('Adulthood', 'วัยผู้ใหญ่'); }, from: 25, to: 39 },
  { id: 'middle', get title() { return tx('Middle years', 'วัยกลางคน'); }, from: 40, to: 59 },
  { id: 'late', get title() { return tx('Late years', 'วัยชรา'); }, from: 60, to: 120 },
];

/** The age at which each stage's played moment happens. */
export const SCENE_AGE: Record<StageDef['id'], number> = {
  early: 3,
  childhood: 8,
  youth: 15,
  coming: 20,
  adult: 30,
  middle: 47,
  late: 66,
};

const TRAITS: Trait[] = ['curious', 'stubborn', 'gentle', 'restless', 'watchful', 'funny', 'proud', 'patient'];
const APTITUDES: Aptitude[] = ['numbers', 'hands', 'words', 'music', 'caring', 'moving'];

export function drawCountry(rng: Rng): Country {
  return weighted(rng, COUNTRIES, (c) => c.birthsM);
}

function poisson(rng: Rng, mean: number): number {
  const limit = Math.exp(-mean);
  let k = 0;
  let p = rng();
  while (p > limit && k < 12) {
    k++;
    p *= rng();
  }
  return k;
}

function drawCast(rng: Rng, country: Country, sex: Sex, setting: Life['setting'], taken: string[]): { cast: Person[]; family: string } {
  const names = country.texture.names;
  const family = pick(rng, names.family);
  const fresh = (pool: string[]) => {
    const free = pool.filter((n) => !taken.includes(n));
    const name = pick(rng, free.length ? free : pool);
    taken.push(name);
    return name;
  };
  const fate = () => pick(rng, ['stays', 'leaves', 'struggles', 'prospers'] as const);
  const person = (role: Role, pool: string[], offset: number, present = true): Person => ({
    role,
    name: fresh(pool),
    trait: pick(rng, TRAITS),
    offset,
    present,
    fate: fate(),
  });

  const siblings = Math.min(4, Math.max(0, poisson(rng, country.society.childrenPerWoman.value) - 1));
  const cast: Person[] = [
    person('mother', names.female, -(20 + Math.floor(rng() * 14))),
    person('father', names.male, -(23 + Math.floor(rng() * 16)), rng() < 0.9),
    person('grandmother', names.female, -(45 + Math.floor(rng() * 20)), rng() < (setting === 'countryside' ? 0.75 : 0.55)),
  ];
  if (siblings > 0) {
    cast.push(person('sibling', rng() < 0.5 ? names.female : names.male, rng() < 0.5 ? -(2 + Math.floor(rng() * 6)) : 2 + Math.floor(rng() * 5)));
  }
  cast.push(person('friend', sex === 'female' ? names.female : names.male, 0));
  return { cast, family };
}

/** A whole person, drawn from independent layers so no two lives share a shape. */
export function createLife(seed: string): Life {
  const key = normalizeSeed(seed);
  const birth = stream(key, 'birth');
  const country = drawCountry(birth);
  const setting = birth() * 100 < country.society.urbanShare ? 'city' : 'countryside';
  const sex: Sex = birth() < boyShare(country.iso3) ? 'male' : 'female';
  const wealth = (1 + Math.floor(birth() * 5)) as Wealth;

  const person = stream(key, 'person');
  const given = pick(person, country.texture.names[sex]);
  const traits = pickDistinct(person, TRAITS, 2);
  const aptitude = pick(person, APTITUDES);

  const { cast, family } = drawCast(stream(key, 'cast'), country, sex, setting, [given]);

  const luckRng = stream(key, 'luck');
  const luck = {
    school: luckRng(),
    work: luckRng(),
    leave: luckRng(),
    health: luckRng(),
    pension: luckRng(),
    lottery: luckRng(),
  };

  const fateRng = stream(key, 'fate');
  const deathAge = drawDeathAge(country.iso3, sex, wealth, fateRng);

  return {
    seed: key,
    bornYear: BORN_YEAR,
    country,
    sex,
    setting,
    wealth,
    given,
    family,
    traits,
    aptitude,
    cast,
    luck,
    deathAge,
    place: 'home',
    flags: [],
    history: [],
  };
}

/** Stages this life reaches, in order. */
export function stagesFor(life: Life): StageDef[] {
  return STAGES.filter((s) => SCENE_AGE[s.id] < life.deathAge);
}

export function castMember(life: Life, role: Role): Person | undefined {
  return life.cast.find((p) => p.role === role && p.present);
}

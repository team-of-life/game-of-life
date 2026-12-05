export type Sex = 'female' | 'male';
export type Setting = 'city' | 'countryside';
export type Wealth = 1 | 2 | 3 | 4 | 5;

export type Climate = 'tropical' | 'monsoon' | 'arid' | 'temperate' | 'continental';
export type Terrain = 'plains' | 'hills' | 'coast' | 'mountains' | 'islands';
export type WorldEventKind =
  | 'drought'
  | 'flood'
  | 'storm'
  | 'earthquake'
  | 'election'
  | 'coup'
  | 'currency'
  | 'epidemic'
  | 'boom'
  | 'unrest';

export interface Stat {
  value: number;
  /** What the number counts, in plain words. */
  what: string;
  source: string;
}

export interface Country {
  id: string;
  iso3: string;
  /** Pixel-scene theme for this country's region. */
  scene: string;
  /** False for countries told through a regional template rather than hand-written texture. */
  handWritten: boolean;
  name: string;
  /** Births per year, millions. Used to weight the birth lottery. */
  birthsM: number;
  economy: {
    income: 'low' | 'lower-middle' | 'upper-middle' | 'high';
    inequality: 'moderate' | 'high' | 'very high';
    livelihoods: { city: string[]; countryside: string[] };
    schoolCost: 'free' | 'low fees' | 'costly';
    pension: Stat;
  };
  geography: {
    climate: Climate;
    terrain: Terrain;
    coastal: boolean;
    hazards: string[];
  };
  politics: {
    government: string;
    stability: 'stable' | 'uneasy' | 'fragile';
    militaryService: 'none' | 'lottery' | 'registration';
    passport: 'strong' | 'medium' | 'weak';
  };
  society: {
    languages: string[];
    religions: string[];
    urbanShare: number;
    childrenPerWoman: Stat;
    secondaryCompletion: { female: Stat; male: Stat };
    womenInPaidWork: Stat;
    lifeExpectancy: Stat;
    commonIllness: string;
  };
  texture: {
    names: { female: string[]; male: string[]; family: string[] };
    foods: string[];
    homes: Record<Setting, Record<'poor' | 'middle' | 'rich', string>>;
    festivals: string[];
    sounds: string[];
    weather: string[];
  };
  /** Rough chance of each event in any ten-year span. */
  eventsPerDecade: Partial<Record<WorldEventKind, number>>;
}

export type Trait = 'curious' | 'stubborn' | 'gentle' | 'restless' | 'watchful' | 'funny' | 'proud' | 'patient';
export type Aptitude = 'numbers' | 'hands' | 'words' | 'music' | 'caring' | 'moving';

export type Role = 'mother' | 'father' | 'grandmother' | 'sibling' | 'friend';

export interface Person {
  role: Role;
  name: string;
  trait: Trait;
  /** Age gap to the player; negative is older. */
  offset: number;
  present: boolean;
  /** How their own life turns, drawn at birth and revealed slowly. */
  fate: 'stays' | 'leaves' | 'struggles' | 'prospers';
}

export type StageId = 'early' | 'childhood' | 'youth' | 'coming' | 'adult' | 'middle' | 'late';

export interface StageDef {
  id: StageId;
  title: string;
  from: number;
  to: number;
}

export interface Memory {
  id: string;
  text: string;
  kind: 'choice' | 'world' | 'person' | 'texture';
}

export interface StageRecord {
  stage: StageId;
  age: number;
  sceneId: string;
  choiceId: string;
  outcome: string;
  event: WorldEventKind | null;
  offered: Memory[];
  kept: Memory | null;
}

export interface Life {
  seed: string;
  bornYear: number;
  country: Country;
  sex: Sex;
  setting: Setting;
  wealth: Wealth;
  given: string;
  family: string;
  traits: Trait[];
  aptitude: Aptitude;
  cast: Person[];
  /** Hidden draws made at birth; each is compared against a sourced rate. */
  luck: { school: number; work: number; leave: number; health: number; pension: number; lottery: number };
  deathAge: number;
  place: 'home' | 'city' | 'abroad';
  flags: string[];
  history: StageRecord[];
}

export interface ChoiceView {
  id: string;
  label: string;
  locked: boolean;
  /** Why the door is closed, in one plain sentence. */
  reason: string | null;
  /** The statistic behind the lock or the odds, when there is one. */
  why: Stat | null;
}

export interface StageView {
  stage: StageDef;
  age: number;
  year: number;
  interlude: string[];
  event: { kind: WorldEventKind; text: string } | null;
  scene: { id: string; title: string; text: string; choices: ChoiceView[] };
}

export interface Ending {
  age: number;
  year: number;
  shape: string;
  lines: string[];
  kept: Memory[];
  rememberedBy: string[];
  /** Cause of death drawn from the WHO mix for this age and sex. */
  cause: string;
  sameSecond: { name: string; country: string; line: string }[];
  sources: string[];
}

import type { Aptitude, Country, Setting, Sex, Trait, Wealth } from '../sim/types.ts';

export type { Aptitude, Country, Setting, Sex, Trait, Wealth };

/** The four stats drawn as bars. Money is a fifth, shown as an amount. */
export type StatKey = 'health' | 'bonds' | 'knowledge' | 'joy';
export type Stats = Record<StatKey, number>;

export type StageId = 'childhood' | 'adolescence' | 'young' | 'midlife' | 'later' | 'old';
export type SlotType = 'turning' | 'everyday' | 'event';
export type DecisionType = SlotType | 'crisis';
export type Place = 'home' | 'city' | 'abroad';
export type Role = 'mother' | 'father' | 'sibling' | 'grandmother' | 'friend' | 'partner' | 'child';
export type Lean = 'people' | 'work' | 'body' | 'learning' | 'self';
export type MarkKind = 'given' | 'happened' | 'chosen';
export type LockKey = 'school' | 'work' | 'leave' | 'pension';

export interface StageDef {
  id: StageId;
  title: string;
  from: number;
  to: number;
}

/**
 * A change to the life. Stat numbers are points on the 0 to 10 bars.
 * `money` is a one-off amount and `income` a lasting change to what the work
 * pays; both are fractions of one year of typical income in the country, so
 * the same decision costs the right amount everywhere.
 */
export interface Delta {
  health?: number;
  bonds?: number;
  knowledge?: number;
  joy?: number;
  money?: number;
  income?: number;
}

/** Something that stays in the life until it is dropped. */
export interface LastingDef {
  /** One per kind: a new pastime replaces the old one. */
  kind: string;
  label: string;
  /** How much of the life's three places it takes. Habits take none. */
  slots?: number;
  /** Applied every time the years pass. */
  upkeep?: Partial<Stats>;
  /** The stat upkeep starts only from this stage (a habit that costs later). */
  upkeepFrom?: StageId;
  /** Per year, as a fraction of typical yearly income. */
  money?: number;
  /** Scene elements shown while it lasts. */
  shows?: string[];
}

export type Cond =
  | { flag: string }
  | { noFlag: string }
  | { has: string }
  | { lacks: string }
  | { min: Partial<Stats> }
  | { max: Partial<Stats> }
  | { cast: Role }
  | { noCast: Role }
  | { sex: Sex }
  | { setting: Setting }
  | { place: Place }
  | { notPlace: Place }
  | { country: (c: Country) => boolean }
  | { crowded: true }
  | { stage: StageId[] }
  /** Savings of at least this many years of typical income. */
  | { saved: number }
  | { any: Cond[] };

export interface Requirement {
  cond: Cond;
  /** Shown on the closed card. */
  reason: string;
}

export interface Outcome {
  effects?: Delta;
  adds?: LastingDef;
  drops?: string[];
  flags?: string[];
  place?: Place;
  /** People who join or leave the life. */
  joins?: Role[];
  leaves?: Role[];
  /** Scene elements that appear or go for good. */
  shows?: string[];
  hides?: string[];
  /** What happened, in one or two sentences. */
  result: string;
  /** What it cost, in a smaller line. */
  price?: string;
  /** Wipes out a debt (used by the money crisis). */
  clearDebt?: boolean;
}

export interface OptionDef extends Outcome {
  id: string;
  label: string;
  /** The card is not offered at all unless these hold. */
  when?: Cond[];
  requires?: Requirement[];
  /** A door closed by a sourced statistic and the luck drawn at birth. */
  lock?: LockKey;
  /** Up-front cost as a fraction of typical yearly income; closed if unaffordable. */
  cost?: number | ((c: Country) => number);
  /** An uncertain result: `odds` of the outcome above, otherwise `lose`. */
  gamble?: { odds: number; per?: Partial<Stats>; lose: Outcome };
  /** Everyday choices only: the same leaning twice becomes a habit. */
  lean?: Lean;
  /** Offered more often to people with these gifts. */
  bias?: (Aptitude | Trait)[];
  /** Ends the life when the gamble is lost. */
  fatal?: boolean;
}

export interface Blow {
  effects: Delta;
  softenedBy: StatKey | 'money';
  /** Why a strong stat softened it. */
  soft: string;
}

export interface DecisionDef {
  id: string;
  type: DecisionType;
  stages: StageId[];
  title: string;
  /** The moment, in one sentence of about 20 words. */
  text: string;
  when?: Cond[];
  /** Turning points: the highest open priority is drawn first. Others: weight. */
  priority?: number;
  weight?: number;
  /** Can come round again in a later stage if it was left unsettled. */
  again?: boolean;
  /** World events land before anyone chooses. */
  world?: string;
  blow?: Blow;
  /** Scene elements shown while the moment is on screen. */
  shows?: string[];
  /** Offer this many of the options, drawn for the person. */
  offer?: number;
  options: OptionDef[];
}

export interface Person {
  role: Role;
  name: string;
  /** Age gap to the player; negative is older. */
  offset: number;
  alive: boolean;
  /** Still part of the life. */
  present: boolean;
  /** Lives in the same home, so appears in the scene. */
  near: boolean;
  dies: number;
}

export interface Mark {
  age: number;
  kind: MarkKind;
  text: string;
  /** The decision it came from, when there is one. */
  decision?: string;
}

export interface Lasting extends LastingDef {
  since: number;
}

export interface Money {
  savings: number;
  income: number;
  /** Whose money it is: the household's in childhood, the player's after. */
  whose: 'household' | 'you';
}

export interface Typical {
  stats: Stats;
  savings: number;
  lifespan: number;
}

export interface Status {
  name: string;
  age: number;
  stage: StageDef;
  where: string;
  stats: Stats;
  money: Money;
  typical: Typical | null;
  home: string;
  people: string[];
  things: string[];
  lasting: { label: string; slots: number }[];
  room: { used: number; of: number };
  marks: Mark[];
}

export interface Change {
  key: StatKey | 'money' | 'income';
  from: number;
  to: number;
}

export interface Line {
  mark?: MarkKind;
  text: string;
  small?: boolean;
}

export interface OptionView {
  id: string;
  label: string;
  open: boolean;
  reason: string | null;
  source: string | null;
  /** Short tags for the card: direction only. */
  tags: string[];
  /** One line each, shown when the card is opened. */
  detail: string[];
  /** For automatic players: now plus one stage of upkeep. */
  preview: Delta;
  lasts: boolean;
}

export type ViewKind = 'birth' | 'arrival' | 'decision' | 'result' | 'passage' | 'keep' | 'ending';

export interface View {
  kind: ViewKind;
  status: Status;
  title: string;
  lines: Line[];
  changes: Change[];
  decision?: { id: string; type: DecisionType };
  options?: OptionView[];
}

export interface DecisionTrace {
  id: string;
  type: DecisionType;
  stage: StageId;
  age: number;
  option: string;
  offered: number;
  closed: number;
}

export interface Summary {
  seed: string;
  country: string;
  sex: Sex;
  setting: Setting;
  wealth: Wealth;
  deathAge: number;
  expected: number;
  cause: string;
  stats: Stats;
  savings: number;
  decisions: DecisionTrace[];
  crises: number;
  strained: number;
  softened: number;
  habits: number;
  seconds: number;
  kept: string | null;
}

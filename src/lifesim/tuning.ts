import type { SlotType, StageDef, StageId, StatKey } from './types.ts';

/**
 * Every number the simulation can be tuned with lives here. They are starting
 * values to adjust by playing, not measurements. The only real-world figures
 * the simulation uses come from `src/sim/countries.ts`.
 */

export const STAGES: StageDef[] = [
  { id: 'childhood', title: 'Childhood', from: 5, to: 11 },
  { id: 'adolescence', title: 'Adolescence', from: 12, to: 17 },
  { id: 'young', title: 'Young adulthood', from: 18, to: 29 },
  { id: 'midlife', title: 'Midlife', from: 30, to: 49 },
  { id: 'later', title: 'Later life', from: 50, to: 64 },
  { id: 'old', title: 'Old age', from: 65, to: 104 },
];

export type PlanName = 'dense' | 'even' | 'full';

/**
 * Which decisions each stage holds, in order.
 * - dense: 18 decisions; young adulthood and midlife hold two turning points
 *   each, because that is where partner, work, children and care compete.
 * - even: 18 decisions; one of each type in every stage (design version 3).
 * - full: 20 decisions; dense plus an everyday choice in those two stages.
 */
export const PLANS: Record<PlanName, Record<StageId, SlotType[]>> = {
  dense: {
    childhood: ['turning', 'everyday', 'event'],
    adolescence: ['turning', 'everyday', 'event'],
    young: ['turning', 'turning', 'event'],
    midlife: ['turning', 'turning', 'event'],
    later: ['everyday', 'event', 'turning'],
    old: ['turning', 'everyday', 'event'],
  },
  even: {
    childhood: ['turning', 'everyday', 'event'],
    adolescence: ['turning', 'everyday', 'event'],
    young: ['turning', 'everyday', 'event'],
    midlife: ['turning', 'everyday', 'event'],
    later: ['everyday', 'event', 'turning'],
    old: ['turning', 'everyday', 'event'],
  },
  full: {
    childhood: ['turning', 'everyday', 'event'],
    adolescence: ['turning', 'everyday', 'event'],
    young: ['turning', 'everyday', 'turning', 'event'],
    midlife: ['turning', 'everyday', 'turning', 'event'],
    later: ['everyday', 'event', 'turning'],
    old: ['turning', 'everyday', 'event'],
  },
};

export const TUNING = {
  /** Seconds a player is assumed to spend, for the play-time estimate. */
  seconds: { opening: 30, arrival: 5, turning: 25, everyday: 12, event: 20, crisis: 20, passage: 10, ending: 60 },

  stat: { min: 0, max: 10 },
  /** A life has room for this many lasting things before it strains. */
  room: 3,
  /** A stat at or below this replaces the next decision with a crisis. */
  crisisAt: 1,
  /** A stat at or above this softens a blow to another. */
  softenAt: 7,
  /** A stat at or above this opens the generous late options. */
  generousAt: 8,
  /** The same leaning this many times becomes a habit. */
  habitAfter: 2,

  money: {
    /**
     * The scale of every amount (GDP per person) and the share of each fifth of
     * households come from the team data, through `src/sim/realdata.ts`.
     */
    /** Household savings at age five, in years of typical income, by fifth. */
    startSavings: [0.02, 0.06, 0.2, 0.6, 2.0],
    /** Share of income put aside in an ordinary year. */
    saveRate: 0.06,
    /**
     * An adult living on less than this share of typical income eats into
     * savings by the difference each year (old age without a pension).
     */
    subsistence: 0.3,
    /** Share of the household's savings a young adult starts out with. */
    startShare: 0.25,
    /** What work pays, relative to typical income: base + perKnowledge x Knowledge. */
    earnBase: 0.45,
    earnPerKnowledge: 0.11,
    /** Work pays a little more to those born with connections, by fifth. */
    connections: [0.85, 0.92, 1.0, 1.08, 1.2],
    place: { home: { city: 1.05, countryside: 0.85 }, city: 1.15, abroad: 2.5 },
    /** Income when a door to paid work is closed (work at home, odd jobs). */
    lockedWork: 0.5,
    /** Income after stopping work, with and without a pension. */
    pension: 0.5,
    noPension: 0.15,
    /** Savings at or above this many years of typical income soften a blow. */
    softenAt: 0.5,
  },

  health: {
    /** Starting Health: 5, shifted by life expectancy and by household wealth. */
    start: 5,
    perLifeYears: 1 / 8,
    lifeYearsAt: 70,
    perWealth: 0.5,
    /** Health falls by one each time the years pass, from this stage on. */
    declineFrom: 'midlife' as StageId,
  },

  death: {
    /**
     * The player's age at death is drawn from the country's life table for
     * their sex and household (`drawDeathAge` in `src/sim/realdata.ts`).
     * This spread is only for the other people in the life.
     */
    spread: 11,
    /** Years of life per point of Health above or below the uneventful path. */
    perHealth: 1.5,
    oldest: 104,
  },

  drift: {
    /** Joy returns one step towards this level each time the years pass. */
    joyRest: 5,
    /** Bonds fade by this much every time the years pass; lasting ties win it back. */
    bondsFade: 1,
    /** Wide circles thin faster: at this many Bonds or more, the fade is doubled. */
    bondsWide: 7,
    /** Before midlife a body below its uneventful path mends by this much. */
    youngMend: 1,
    /** Knowledge gained from a stage spent in school. */
    school: 2,
  },

  strain: { health: -1, joy: -1 } as Partial<Record<StatKey, number>>,

  /**
   * World events use the rates in `countries.ts` (chance per ten years), scaled
   * and capped per stage so that personal events get their share of the slots.
   */
  world: { scale: 0.5, capPerStage: 0.25 },

  /** How many simulated lives from the same birth give the "typical" marks. */
  typicalLives: 80,
};

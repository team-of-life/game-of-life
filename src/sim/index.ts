export * from './types';
export { COUNTRIES, DATA_NOTE, countryById } from './countries';
export { createLife, stagesFor, STAGES, SCENE_AGE, BORN_YEAR, MIN_DEATH_AGE } from './life';
export { viewStage, choose, keep, ending, isOver, currentStage, describeBirth, sameSecond, drawEvent, LockedChoiceError, StageOrderError } from './engine';
export { normalizeSeed } from './rng';
export { setLang, getLang, tx, type Lang } from './i18n';
export { noun } from './th-nouns';

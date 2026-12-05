import type { Life, StageId } from '../../sim';

// Picks which of Thibault's scenes (#design-elements) to show for a moment in a life.
export type Region = 'wa' | 'ne' | 'sea' | 'na' | 'ee' | 'ru' | 'cn';
export type SceneKey =
  | 'work_fish' | 'travel_fly' | 'sport_football' | 'hobby_knit' | 'family_home' | 'work_farm' | 'work_shop'
  | 'work_build' | 'work_factory' | 'work_drive' | 'work_teach' | 'study_class' | 'work_health' | 'work_office'
  | 'work_cook' | 'work_mech';

// Thibault has 7 regions so far. Each country's look comes from the data pipeline's scene_region;
// some are provisional until South Asia, Latin America and more regions are drawn.
export const regionFor = (life: Life): Region => (life.place === 'abroad' ? 'na' : (life.country.scene as Region));

const WORK: [RegExp, SceneKey][] = [
  [/fish|boat/, 'work_fish'],
  [/restaurant|noodle|kitchen|warung/, 'work_cook'],
  [/repair/, 'work_mech'],
  [/factory|mill|workshop|kiln|laundry|tailor/, 'work_factory'],
  [/market|stall|shop|mall/, 'work_shop'],
  [/office|call centre|bank|tower/, 'work_office'],
  [/hospital|clinic/, 'work_health'],
  [/motorbike|rickshaw|bus|delivery|ride|truck/, 'work_drive'],
  [/school|teach/, 'work_teach'],
  [/construction|site|brick/, 'work_build'],
  [/field|farm|paddy|terrace|herd|cattle|estate|plantation|cooperative|yam|cassava/, 'work_farm'],
];
export function workScene(life: Life): SceneKey {
  const list = life.country.economy.livelihoods[life.place === 'home' ? life.setting : 'city'];
  const job = list[life.given.length % list.length].toLowerCase();
  return WORK.find(([re]) => re.test(job))?.[1] ?? (life.setting === 'city' ? 'work_office' : 'work_farm');
}

const hobby = (l: Life): SceneKey => (l.aptitude === 'moving' ? 'sport_football' : 'hobby_knit');

// The scene behind a stage's question, before the player chooses.
const BY_SCENE: Record<string, (l: Life) => SceneKey> = {
  fever: () => 'work_health',
  'first-word': () => 'family_home',
  'school-road': () => 'study_class',
  chores: (l) => (l.setting === 'countryside' ? 'work_farm' : 'family_home'),
  gift: hobby,
  festival: () => 'family_home',
  'school-fork': () => 'study_class',
  lottery: () => 'family_home',
  university: () => 'study_class',
  'leave-home': () => 'travel_fly',
  children: () => 'family_home',
  offer: workScene,
  'parent-old': () => 'family_home',
  'friend-returns': () => 'sport_football',
  retire: workScene,
  'children-care': () => 'family_home',
  telling: () => 'family_home',
};

// The scene that plays after a choice: what the player just did.
const BY_CHOICE: Record<string, (l: Life) => SceneKey> = {
  doctor: () => 'work_health',
  ahead: () => 'study_class',
  lamp: () => 'study_class',
  help: (l) => (l.setting === 'countryside' ? 'work_farm' : 'work_cook'),
  play: () => 'sport_football',
  friends: () => 'sport_football',
  'lean-in': hobby,
  continue: () => 'study_class',
  enrol: () => 'study_class',
  work: workScene,
  job: workScene,
  city: () => 'travel_fly',
  abroad: () => 'travel_fly',
  care: () => 'work_health',
};

export function stageScene(life: Life, sceneId: string | null, stage: StageId | 'end'): SceneKey {
  if (stage === 'end' || !sceneId) return 'family_home';
  return (BY_SCENE[sceneId] ?? (() => 'family_home'))(life);
}

export function choiceScene(life: Life, sceneId: string, choiceId: string): SceneKey {
  const f = BY_CHOICE[choiceId];
  return f ? f(life) : stageScene(life, sceneId, 'adult');
}

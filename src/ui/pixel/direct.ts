import type { Life } from '../../sim';
import { SCENE_AFTER, SCENE_FOR, WORK as WORK_SCENE } from '../../lifesim/content/scenes.ts';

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

// The scene for a moment in the decision simulation: read from the mapping the simulation owns
// (src/lifesim/content/scenes.ts), which the graphics list is generated from.
const DRAWN = new Set<string>([
  'work_fish', 'travel_fly', 'sport_football', 'hobby_knit', 'family_home', 'work_farm', 'work_shop', 'work_build',
  'work_factory', 'work_drive', 'work_teach', 'study_class', 'work_health', 'work_office', 'work_cook', 'work_mech',
]);
/** The nearest drawn scene for each one that is still to be drawn. */
const UNTIL_DRAWN: Record<string, SceneKey> = {
  hobby_music: 'hobby_knit',
  hobby_read: 'study_class',
  hobby_dance: 'sport_football',
  hobby_roam: 'sport_football',
};

function drawn(name: string | undefined, life: Life): SceneKey {
  if (!name) return 'family_home';
  if (name === WORK_SCENE) return workScene(life);
  if (DRAWN.has(name)) return name as SceneKey;
  return UNTIL_DRAWN[name] ?? 'family_home';
}

/** `chosenCard` is the id of the card just taken, or empty while the decision is still being asked. */
export function simScene(life: Life, decisionId: string, chosenCard: string): SceneKey {
  const after = chosenCard ? SCENE_AFTER[`${decisionId}.${chosenCard}`] : undefined;
  return drawn(after ?? SCENE_FOR[decisionId], life);
}

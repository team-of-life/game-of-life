import type { Life } from '../../sim';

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

// The scene for a moment in the decision simulation (src/lifesim): chosen from the decision's id and,
// once the player has chosen, from words in the card they took.
const BY_DECISION: [RegExp, (l: Life) => SceneKey][] = [
  [/asked-to-teach|stories|show-them/, () => 'work_teach'],
  [/school|lamp|teacher|evening-lessons|certificate|contest|way-to-school/, () => 'study_class'],
  [/^work$|extra-shifts|busy-season|work-closes|recruiter|boom|good-year|slowing|coin|uncle/, workScene],
  [/leave|the-journey|friend-leaves|letters|long-holiday/, () => 'travel_fly'],
  [/fever|pain|cough|fall|accident|epidemic|crisis-health|parent-ill|care/, () => 'work_health'],
  [/drought|flood|family-land|your-yard|patch/, (l) => (l.setting === 'countryside' && l.place === 'home' ? 'work_farm' : 'family_home')],
];
const BY_LABEL: [RegExp, (l: Life) => SceneKey][] = [
  [/\b(ball|football|swim|dancing|wrestling)\b/i, () => 'sport_football'],
  [/\b(sew|sewing|knit|weave|weaving|carving)\b/i, () => 'hobby_knit'],
  [/\b(school|study|lessons?|books?)\b/i, () => 'study_class'],
  [/\b(abroad|move to the city|go to the city)\b/i, () => 'travel_fly'],
  [/\b(doctor|clinic|hospital)\b/i, () => 'work_health'],
];

export function simScene(life: Life, decisionId: string, chosenLabel: string): SceneKey {
  const byLabel = chosenLabel && BY_LABEL.find(([re]) => re.test(chosenLabel));
  if (byLabel) return byLabel[1](life);
  if (decisionId === 'pastime') return life.aptitude === 'moving' ? 'sport_football' : 'hobby_knit';
  return BY_DECISION.find(([re]) => re.test(decisionId))?.[1](life) ?? 'family_home';
}

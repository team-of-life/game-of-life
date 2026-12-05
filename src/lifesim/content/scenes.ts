/**
 * Which picture goes with which decision. The game shows one animated scene
 * per moment (`src/ui/pixel/lifesim.js`). This file names the scene for every
 * decision, and for a card where choosing it changes the picture.
 *
 * It is a proposal for the artist to correct, not a rule of the simulation:
 * nothing here changes how a life plays. `docs/design/GRAPHICS_LIST.md` is
 * generated from it.
 */

/** Stands for the work scene that fits the person's livelihood (farm, shop, factory and so on). */
export const WORK = 'work_*';

/** Scenes the decisions need that are not drawn yet. */
export const NEW_SCENES: Record<string, { title: string; note: string }> = {
  family_inside: { title: 'Inside the home', note: 'One room in the evening: a lamp, a table, a mat or bed. Has to work with one figure alone and with the whole household.' },
  family_couple: { title: 'Two people', note: 'The player and a partner, side by side at the home. A wedding marker in the region’s style when they marry. No sex is implied for either figure.' },
  family_festival: { title: 'Festival', note: 'The region’s own celebration at or near the home: lights, flags or lamps, food, a crowd.' },
  place_street: { title: 'The lane', note: 'The road outside: other children, passers-by, a wall to stand behind. City and countryside versions.' },
  hobby_music: { title: 'Music', note: 'Playing an instrument of the region with one other person.' },
  hobby_read: { title: 'Reading', note: 'Reading alone: a small stack of worn books and newspapers.' },
  hobby_gather: { title: 'The gatherings', note: 'A shared place with people sitting together (lamp, bench, doorway). Must not name one religion.' },
  hobby_roam: { title: 'Roaming', note: 'A child on a path leading away from the houses, into the region’s landscape.' },
  hobby_tend: { title: 'Looking after others', note: 'Countryside: two or three animals. City: small children from the lane.' },
  hobby_dance: { title: 'Dancing', note: 'Dancing in the region’s festival clothes.' },
};

/** The scene on screen while each decision is asked. */
export const SCENE_FOR: Record<string, string> = {
  // Turning points
  pastime: 'family_home',
  school: 'study_class',
  partner: 'family_couple',
  leave: 'family_home',
  work: WORK,
  children: 'family_home',
  care: 'family_home',
  slowing: WORK,
  'growing-old': 'family_home',
  'passing-on': 'family_inside',

  // Everyday choices
  lamp: 'family_inside',
  'busy-season': WORK,
  coin: 'work_shop',
  'little-one': 'place_street',
  'way-to-school': 'place_street',
  cigarette: 'place_street',
  'evening-lessons': 'study_class',
  'long-holiday': 'family_home',
  letters: 'study_class',
  contest: 'family_festival',
  'extra-shifts': WORK,
  'festival-home': 'family_festival',
  'cousin-loan': 'family_home',
  pain: 'work_health',
  'early-hours': 'family_inside',
  'old-quarrel': 'place_street',
  'money-put-by': 'family_home',
  celebration: 'family_festival',
  stories: 'family_inside',
  patch: 'family_home',

  // World events: the home from outside, with the event's overlay over it
  drought: 'family_home',
  flood: 'family_home',
  storm: 'family_home',
  earthquake: 'family_home',
  epidemic: 'place_street',
  currency: 'work_shop',
  coup: 'family_inside',
  unrest: 'place_street',
  boom: 'work_build',

  // Personal events
  fever: 'work_health',
  teacher: 'study_class',
  'friend-leaves': 'place_street',
  'parent-ill': 'work_health',
  'work-closes': WORK,
  uncle: 'family_inside',
  accident: WORK,
  draft: 'family_home',
  theft: 'family_home',
  'first-child': 'family_inside',
  'good-year': WORK,
  'old-friend': 'family_home',
  fall: 'family_home',
  'thin-dog': 'family_home',
  'older-child': 'place_street',
  'said-about-family': 'place_street',
  recruiter: 'place_street',
  wallet: 'place_street',
  grandchild: 'family_inside',
  'family-land': 'family_home',
  'forgotten-name': 'family_inside',
  photograph: 'family_inside',
  cough: 'work_health',
  certificate: 'study_class',
  'show-them': 'family_home',
  'child-at-the-door': 'family_home',
  'asked-to-teach': 'work_teach',
  'your-yard': 'family_home',
  'the-journey': 'travel_fly',

  // Crises
  'crisis-health': 'work_health',
  'crisis-money': 'family_inside',
  'crisis-bonds': 'family_inside',
  'crisis-joy': 'family_inside',
  'crisis-room': 'family_inside',
};

/** Cards that change the picture once chosen, as `decision.card`. */
export const SCENE_AFTER: Record<string, string> = {
  'pastime.ball': 'sport_football',
  'pastime.music': 'hobby_music',
  'pastime.reading': 'hobby_read',
  'pastime.making': 'hobby_knit',
  'pastime.gathering': 'hobby_gather',
  'pastime.roaming': 'hobby_roam',
  'pastime.tending': 'hobby_tend',
  'pastime.dancing': 'hobby_dance',
  'pastime.lessons': 'study_class',
  'school.work': WORK,
  'school.trade': 'work_mech',
  'leave.city': 'travel_fly',
  'leave.abroad': 'travel_fly',
  'work.own': 'work_shop',
  'slowing.pension': 'family_home',
  'slowing.children': 'family_home',
  'slowing.savings': 'family_home',
  'passing-on.teach': 'work_teach',
  'lamp.lessons': 'study_class',
  'evening-lessons.hours': WORK,
  'festival-home.work': WORK,
  'pain.wait': 'family_inside',
  'fever.hold-on': 'family_inside',
  'parent-ill.home-care': 'family_inside',
  'recruiter.go': 'travel_fly',
  'the-journey.stay': 'family_home',
  'certificate.night-school': 'study_class',
  'boom.learn': 'study_class',
  'crisis-health.work-on': WORK,
  'crisis-money.hard-work': WORK,
  'crisis-bonds.gathering': 'hobby_gather',
};

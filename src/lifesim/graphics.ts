import { WORLD } from '../sim/realdata.ts';
import { REGIONS } from '../sim/regions.ts';
import { regionKeys, sceneKeys, sceneNote } from '../ui/pixel/lifesim.js';
import { runBatch } from './batch.ts';
import { ELEMENTS } from './content/elements.ts';
import type { ElementKind } from './content/elements.ts';
import { NEW_SCENES, SCENE_AFTER, SCENE_FOR, WORK } from './content/scenes.ts';
import { DECISIONS } from './engine.ts';
import { STAGES } from './tuning.ts';
import type { DecisionDef, OptionDef, Outcome, Role, StageId } from './types.ts';

/**
 * Builds the list of graphics the game needs, from the same decisions the
 * simulation plays. Nothing here is written by hand: add a decision or a
 * `shows` entry and the list changes with it.
 */

const ROLE_ELEMENT: Partial<Record<Role, string>> = { friend: 'person:friend', partner: 'person:partner', child: 'person:children', mother: 'person:mother-old' };
const KIND_TITLE: Record<ElementKind, string> = { person: 'People', object: 'Objects', home: 'Homes', overlay: 'Event overlays' };
const TYPE_TITLE: Record<string, string> = { turning: 'Turning point', everyday: 'Everyday choice', event: 'Event', crisis: 'Crisis' };

const outcomesOf = (o: OptionDef): Outcome[] => [o, ...(o.gamble ? [o.gamble.lose] : [])];

function appears(o: Outcome): string[] {
  const ids = [...(o.shows ?? []), ...(o.adds?.shows ?? [])];
  for (const role of o.joins ?? []) if (ROLE_ELEMENT[role]) ids.push(ROLE_ELEMENT[role]!);
  if (o.place === 'city') ids.push('home:city-room');
  if (o.place === 'abroad') ids.push('home:abroad');
  return [...new Set(ids)];
}

function goes(o: Outcome): string[] {
  const ids = [...(o.hides ?? [])];
  for (const role of o.leaves ?? []) ids.push(`person:${role}`);
  return ids;
}

const names = (ids: string[]) => ids.map((id) => ELEMENTS[id]?.name ?? id).join(', ');
const cell = (text: string) => text.replace(/\|/g, '/');
const REGION_NAMES: Record<string, string> = {
  sub_saharan_africa: 'Sub-Saharan Africa',
  south_asia: 'South Asia',
  middle_east_north_africa: 'Middle East and North Africa',
  east_asia_pacific: 'East Asia and Pacific',
  latin_america_caribbean: 'Latin America and the Caribbean',
  north_america: 'North America',
  europe_central_asia: 'Europe and Central Asia',
};
const words = (key: string) => REGION_NAMES[key] ?? key.replace(/_/g, ' ').replace(/^./, (ch) => ch.toUpperCase());

/** The looks drawn so far, and the region of the data each was drawn for. */
const LOOKS: Record<string, { name: string; home: string }> = {
  wa: { name: 'West Africa', home: 'sub_saharan_africa' },
  ne: { name: 'Northern Europe', home: 'europe_central_asia' },
  sea: { name: 'Southeast Asia', home: 'east_asia_pacific' },
  na: { name: 'North America', home: 'north_america' },
  ee: { name: 'Eastern Europe', home: 'europe_central_asia' },
  ru: { name: 'Russia', home: 'europe_central_asia' },
  cn: { name: 'China', home: 'east_asia_pacific' },
};

const DRAWN = new Set(sceneKeys());
const WORK_SCENES = sceneKeys().filter((k) => k.startsWith('work_'));
const isDrawn = (scene: string) => scene === WORK || DRAWN.has(scene);
const sceneName = (scene: string) => (scene === WORK ? 'the work scene for the livelihood' : `\`${scene}\``);

/** The scene a decision is asked in, and the scene each of its cards leads to. */
export function scenesOf(d: DecisionDef): { before: string; after: Map<string, string> } {
  const before = SCENE_FOR[d.id];
  if (!before) throw new Error(`No scene named for decision "${d.id}" in content/scenes.ts`);
  const after = new Map<string, string>();
  for (const o of d.options) after.set(o.id, SCENE_AFTER[`${d.id}.${o.id}`] ?? before);
  return { before, after };
}

/** Share of simulated lives in which each decision and each element turns up. */
function frequencies(lives: number) {
  const runs = runBatch('random', { lives, plan: 'dense', seed: 'GRAPHICS' });
  const decisions = new Map<string, number>();
  const elements = new Map<string, number>();
  const scenes = new Map<string, number>();
  for (const r of runs) {
    const seenDecisions = new Set<string>();
    const seenElements = new Set<string>();
    const seenScenes = new Set<string>();
    for (const d of r.decisions) {
      const def = DECISIONS.find((x) => x.id === d.id)!;
      seenDecisions.add(d.id);
      const sc = scenesOf(def);
      seenScenes.add(sc.before);
      seenScenes.add(sc.after.get(d.option)!);
      for (const id of def.shows ?? []) seenElements.add(id);
      const option = def.options.find((o) => o.id === d.option)!;
      for (const id of appears(option)) seenElements.add(id);
    }
    for (const id of seenDecisions) decisions.set(id, (decisions.get(id) ?? 0) + 1);
    for (const id of seenElements) elements.set(id, (elements.get(id) ?? 0) + 1);
    for (const id of seenScenes) scenes.set(id, (scenes.get(id) ?? 0) + 1);
  }
  const share = (m: Map<string, number>, id: string) => Math.round((100 * (m.get(id) ?? 0)) / lives);
  return { decision: (id: string) => share(decisions, id), element: (id: string) => share(elements, id), scene: (id: string) => share(scenes, id) };
}

export function graphicsList(lives = 1000): string {
  const freq = frequencies(lives);
  const out: string[] = [];
  const say = (...lines: string[]) => out.push(...lines);

  const usedBy = new Map<string, Set<string>>();
  const use = (id: string, decision: string) => {
    if (!usedBy.has(id)) usedBy.set(id, new Set());
    usedBy.get(id)!.add(decision);
  };
  for (const d of DECISIONS) {
    for (const id of d.shows ?? []) use(id, d.id);
    for (const o of d.options) for (const oc of outcomesOf(o)) for (const id of [...appears(oc), ...goes(oc)]) use(id, d.id);
  }

  const counts = { decisions: DECISIONS.length, cards: DECISIONS.reduce((n, d) => n + d.options.length, 0), elements: Object.keys(ELEMENTS).length };

  // Which decisions use each scene, before a choice or after one.
  const sceneUse = new Map<string, Set<string>>();
  for (const d of DECISIONS) {
    const sc = scenesOf(d);
    for (const scene of [sc.before, ...sc.after.values()]) {
      if (!sceneUse.has(scene)) sceneUse.set(scene, new Set());
      sceneUse.get(scene)!.add(d.id);
    }
  }
  const newScenes = Object.keys(NEW_SCENES).sort((a, b) => freq.scene(b) - freq.scene(a));
  const covered = DECISIONS.filter((d) => {
    const sc = scenesOf(d);
    return [sc.before, ...sc.after.values()].every(isDrawn);
  }).length;

  // Which drawn look each region of the data is shown with, by share of the world's births.
  const total = WORLD.countries.reduce((n, c) => n + c.w, 0);
  const pairs = new Map<string, { region: string; look: string; countries: number; births: number }>();
  for (const c of WORLD.countries) {
    const key = `${c.region}>${c.scene}`;
    const row = pairs.get(key) ?? { region: c.region, look: c.scene, countries: 0, births: 0 };
    row.countries++;
    row.births += c.w / total;
    pairs.set(key, row);
  }
  const lookRows = [...pairs.values()].sort((a, b) => b.births - a.births);
  const borrowed = lookRows.filter((r) => LOOKS[r.look]?.home !== r.region);
  // Regions of the data with no look drawn for them at all.
  const withOwn = new Set(lookRows.filter((r) => LOOKS[r.look]?.home === r.region).map((r) => r.region));
  const borrowedBy = new Map<string, number>();
  for (const r of borrowed) if (!withOwn.has(r.region)) borrowedBy.set(r.region, (borrowedBy.get(r.region) ?? 0) + r.births);
  const percent = (x: number) => `${(100 * x).toFixed(1)}%`;

  say(
    '# Graphics list',
    '',
    'For thibault. Generated from the decisions the simulation plays and from the scenes already drawn (`npm run sim:graphics`). Do not edit by hand: change `src/lifesim/content/` and generate it again.',
    '',
    `The game has ${counts.decisions} decisions with ${counts.cards} cards between them. Each decision is shown with one scene. "Seen in" is the share of ${lives.toLocaleString('en')} simulated lives, played with random choices, in which the item turned up. It shows what is worth drawing first.`,
    '',
    'Which scene goes with which decision is a proposal, in `src/lifesim/content/scenes.ts`. Correct it there.',
    '',
    '## 1. What to draw first',
    '',
    `- **Scenes.** ${DRAWN.size} scenes are drawn. They are enough for ${covered} of the ${counts.decisions} decisions. The other ${counts.decisions - covered} need ${newScenes.length} new scenes, listed in part 2 in order of how often a life reaches them.`,
    `- **Regions.** ${regionKeys().length} looks are drawn. ${[...borrowedBy.entries()].sort((a, b) => b[1] - a[1]).map(([region, births]) => `${words(region)} (${percent(births)} of births)`).join(', ')} have no look of their own and are shown with another region’s. Part 3 has the table.`,
    `- **Changes inside a scene.** A life changes what a scene holds: a partner, children, a dog, a damaged home. Part 5 lists these ${counts.elements} elements. The scenes do not show them yet.`,
    '',
    '## 2. Scenes',
    '',
    '### New scenes needed',
    '',
    '| Scene | What it has to show | Seen in | Decisions that use it |',
    '|---|---|---|---|',
  );
  for (const key of newScenes) {
    say(`| \`${key}\` ${NEW_SCENES[key].title} | ${cell(NEW_SCENES[key].note)} | ${freq.scene(key)}% | ${[...(sceneUse.get(key) ?? [])].join(', ') || '-'} |`);
  }
  say('', '### Scenes already drawn', '', '| Scene | Seen in | Decisions that use it |', '|---|---|---|');
  const drawnRows = [...DRAWN].filter((k) => !k.startsWith('work_') || sceneUse.has(k)).map((k) => ({ k, seen: freq.scene(k) }));
  drawnRows.sort((a, b) => b.seen - a.seen);
  for (const r of drawnRows) say(`| \`${r.k}\` | ${r.seen}% | ${[...(sceneUse.get(r.k) ?? [])].join(', ') || '-'} |`);
  say(
    `| The work scene for the livelihood (${WORK_SCENES.map((k) => `\`${k}\``).join(', ')}) | ${freq.scene(WORK)}% | ${[...(sceneUse.get(WORK) ?? [])].join(', ')} |`,
    '',
    'Every new scene needs a version for each look in part 3, as the drawn ones have. For example, `family_home` is drawn as: ' +
      regionKeys().map((k) => `${LOOKS[k]?.name ?? k}: ${sceneNote('family_home', k)}`).join('; ') + '.',
    '',
    '## 3. Regions',
    '',
    'Each country in the data names the look it is shown with. A row marked "borrowed" is a region of the data shown with a look drawn for another region.',
    '',
    '| Region in the data | Shown with | Countries | Share of births | |',
    '|---|---|---|---|---|',
  );
  for (const r of lookRows) {
    say(`| ${words(r.region)} | ${LOOKS[r.look]?.name ?? r.look} | ${r.countries} | ${percent(r.births)} | ${LOOKS[r.look]?.home === r.region ? '' : 'borrowed'} |`);
  }
  say(
    '',
    `Borrowed looks cover ${percent(borrowed.reduce((n, r) => n + r.births, 0))} of births. The share of births is how often a player is born there.`,
    '',
    'The text of the game already describes a home for each region, in city and countryside and at three levels of wealth (`src/sim/regions.ts`). A look for a new region can start from these:',
    '',
    '| Region | Setting | Poor | Middle | Rich |',
    '|---|---|---|---|---|',
  );
  for (const [key, t] of Object.entries(REGIONS)) {
    for (const setting of ['city', 'countryside'] as const) {
      const h = t.homes[setting];
      say(`| ${words(key)} | ${setting} | ${cell(h[0][0])} | ${cell(h[1][0])} | ${cell(h[2][0])} |`);
    }
  }
  say(
    '',
    'Eight countries (India, China, Nigeria, Pakistan, Indonesia, United States, Brazil, Thailand) have their own home descriptions in `src/sim/countries.ts`. In adult life the home follows the player’s own money, so one life can pass through several levels.',
    '',
    '## 4. What is always on screen',
    '',
    'The screen has four parts, top to bottom, and the layout never changes.',
    '',
    '| Part | What has to be drawn |',
    '|---|---|',
    '| Life line | A thin line from birth to now. Three marks: a square (given), a ring (happened), a filled dot (chosen), and a dashed ring for "now". |',
    '| Stats | Four small bars from 0 to 10 (Health, Bonds, Knowledge, Joy), each with a tick for the typical level and a heavier state with an arrow when it just moved. Money is shown as an amount beside them: savings, and income per year. |',
    '| Scene | The scene for the moment, from part 2, with the elements of part 5 in it. |',
    '| Moment | One sentence and two or three cards. A card has four states: closed (dashed, greyed, with its reason), open, opened (showing what it does), chosen. Tags on a card: an arrow up or down with a stat name or an amount, "lasts", "not certain". |',
    '',
    'Five screens are not decisions and appear in every life:',
    '',
    '| Screen | When | What has to be drawn |',
    '|---|---|---|',
    '| Birth | Once | The home from outside (`family_home`) with the family in front of it. The text gives country, city or countryside, sex and household wealth. |',
    '| Arrival at a stage | Up to six times | `family_home` with the player at the new age and whoever is in the life now. |',
    '| The years pass | Up to five times | The same scene, ageing: a change of light or season, figures older. |',
    '| Keep one moment | Once, at the end | A frame that holds a small still of any earlier scene. |',
    '| Ending | Once | The life line opened into a list, the stats beside their typical levels, and the people who remember the player. No death is shown. |',
    '',
    '## 5. What a life adds to a scene',
    '',
    'These appear, stay and leave as the player chooses. Each has to read at the size of a small figure or object inside any scene.',
    '',
  );

  for (const kind of ['person', 'object', 'home', 'overlay'] as ElementKind[]) {
    say(`### ${KIND_TITLE[kind]}`, '', '| Element | What it has to show | Seen in | Used by |', '|---|---|---|---|');
    const rows = Object.entries(ELEMENTS)
      .filter(([, e]) => e.kind === kind)
      .map(([id, e]) => ({ id, e, seen: freq.element(id), by: [...(usedBy.get(id) ?? [])] }));
    const birth: Record<string, string> = { 'person:you': 'every life', 'person:mother': 'every life', 'home:base': 'every life', 'person:father': 'most lives', 'person:sibling': 'some lives', 'person:grandmother': 'some lives' };
    rows.sort((a, b) => Number(b.id in birth) - Number(a.id in birth) || b.seen - a.seen);
    for (const r of rows) {
      say(`| ${r.e.name} | ${cell(r.e.note)} | ${birth[r.id] ?? `${r.seen}%`} | ${r.id in birth ? ['from birth', ...r.by].join(', ') : r.by.join(', ') || '-'} |`);
    }
    say('');
  }

  say('## 6. Every decision, its scene, and what each card changes', '');
  const firstStage = (d: DecisionDef) => STAGES.findIndex((s) => s.id === d.stages[0]);
  const groups: { title: string; filter: (d: DecisionDef) => boolean }[] = [
    ...STAGES.map((s) => ({ title: s.title, filter: (d: DecisionDef) => d.type !== 'crisis' && !d.world && STAGES[firstStage(d)].id === s.id })),
    { title: 'World events (any stage, by the country’s rates)', filter: (d) => !!d.world },
    { title: 'Crises (any stage, when a stat hits the floor)', filter: (d) => d.type === 'crisis' },
  ];
  for (const g of groups) {
    const list = DECISIONS.filter(g.filter).sort((a, b) => freq.decision(b.id) - freq.decision(a.id));
    if (list.length === 0) continue;
    say(`### ${g.title}`, '');
    for (const d of list) {
      const stages = d.stages.length === STAGES.length ? 'any stage' : d.stages.map((id: StageId) => STAGES.find((s) => s.id === id)!.title.toLowerCase()).join(', ');
      say(`**${cell(d.title)}** (\`${d.id}\`) · ${TYPE_TITLE[d.type]} · ${stages} · seen in ${freq.decision(d.id)}% of lives`, '', `> ${d.text}`, '');
      const sc = scenesOf(d);
      say(`Scene: ${sceneName(sc.before)}${isDrawn(sc.before) ? '' : ' (new)'}.${d.shows?.length ? ` Over it while the decision is on screen: ${names(d.shows)}.` : ''}`, '');
      say('| Card | Scene after | Appears | Leaves |', '|---|---|---|---|');
      for (const o of d.options) {
        const add = new Set<string>();
        const gone = new Set<string>();
        for (const oc of outcomesOf(o)) {
          appears(oc).forEach((id) => add.add(id));
          goes(oc).forEach((id) => gone.add(id));
        }
        for (const kindDropped of o.drops ?? []) gone.add(kindDropped === 'pastime' ? 'the pastime’s object' : kindDropped === 'work' ? 'the work’s object' : kindDropped);
        const next = sc.after.get(o.id)!;
        say(`| ${cell(o.label)} | ${next === sc.before ? 'same' : `${sceneName(next)}${isDrawn(next) ? '' : ' (new)'}`} | ${add.size ? names([...add]) : '-'} | ${gone.size ? names([...gone]) : '-'} |`);
      }
      say('');
    }
  }

  say(
    '## 7. Notes',
    '',
    '- Words in {braces} are filled in from the country and the people in the life: names, the place of work, food.',
    '- Pastimes are the same nine everywhere, because the data has no pastimes per country. The instrument, the festival clothes and the place of gathering most need a version per look.',
    '- Illness, death and violence are never shown in detail: a figure leaves the scene, a crowd is far away.',
    '- The partner is not tied to one sex anywhere in the text. How that should look where the law forbids it is not decided.',
    '',
  );
  return out.join('\n');
}

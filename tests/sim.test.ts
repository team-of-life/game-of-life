import { describe, expect, it } from 'vitest';
import {
  choose,
  COUNTRIES,
  createLife,
  ending,
  isOver,
  keep,
  LockedChoiceError,
  StageOrderError,
  stagesFor,
  viewStage,
  type Life,
} from '../src/sim';
import { SCENES } from '../src/sim/scenes';

const seeds = (n: number) => Array.from({ length: n }, (_, i) => `SEED-${i}`);

/** Plays a whole life, choosing the k-th open option each time. */
function play(seed: string, pickIndex = 0, keepIndex = 0): Life {
  let life = createLife(seed);
  let guard = 0;
  while (!isOver(life)) {
    const view = viewStage(life)!;
    const open = view.scene.choices.filter((c) => !c.locked);
    expect(open.length, `${seed} ${view.scene.id} has no open choice`).toBeGreaterThan(0);
    const r = choose(life, open[pickIndex % open.length].id);
    life = keep(r.life, r.offered[keepIndex % r.offered.length].id);
    if (++guard > 20) throw new Error('life did not end');
  }
  return life;
}

describe('birth', () => {
  it('the same seed gives the same life, ignoring case and spaces', () => {
    expect(createLife('demo')).toEqual(createLife('  DEMO '));
    for (const s of seeds(20)) expect(play(s, 1, 2)).toEqual(play(s, 1, 2));
  });

  it('every layer varies across seeds', () => {
    const lives = seeds(400).map((s) => createLife(s));
    expect(new Set(lives.map((l) => l.country.id)).size).toBe(COUNTRIES.length);
    expect(new Set(lives.map((l) => l.setting)).size).toBe(2);
    expect(new Set(lives.map((l) => l.sex)).size).toBe(2);
    expect(new Set(lives.map((l) => l.wealth)).size).toBe(5);
    expect(new Set(lives.map((l) => l.traits.join())).size).toBeGreaterThan(30);
  });

  it('the birth lottery follows births per country', () => {
    const lives = seeds(4000).map((s) => createLife(s));
    const india = lives.filter((l) => l.country.id === 'india').length / lives.length;
    const thailand = lives.filter((l) => l.country.id === 'thailand').length / lives.length;
    const total = COUNTRIES.reduce((a, c) => a + c.birthsM, 0);
    expect(india).toBeGreaterThan(23 / total - 0.03);
    expect(india).toBeLessThan(23 / total + 0.03);
    expect(thailand).toBeLessThan(0.03);
  });

  it('every country has every profile field filled', () => {
    for (const c of COUNTRIES) {
      expect(c.economy.livelihoods.city.length).toBeGreaterThan(0);
      expect(c.geography.hazards.length).toBeGreaterThan(0);
      expect(c.politics.government.length).toBeGreaterThan(0);
      expect(c.society.languages.length).toBeGreaterThan(0);
      expect(c.texture.names.female.length).toBeGreaterThan(2);
      for (const stat of [c.society.lifeExpectancy, c.society.womenInPaidWork, c.economy.pension, c.society.secondaryCompletion.female]) {
        expect(stat.source).toMatch(/\w/);
      }
    }
  });
});

describe('playing a life', () => {
  it('locked choices carry a reason and cannot be chosen', () => {
    let found = 0;
    for (const s of seeds(300)) {
      let life = createLife(s);
      while (!isOver(life)) {
        const view = viewStage(life)!;
        for (const c of view.scene.choices.filter((c) => c.locked)) {
          found++;
          expect(c.reason).toMatch(/\w/);
          expect(() => choose(life, c.id)).toThrow(LockedChoiceError);
        }
        const r = choose(life, view.scene.choices.find((c) => !c.locked)!.id);
        life = keep(r.life, r.offered[0].id);
      }
    }
    expect(found).toBeGreaterThan(50);
  });

  it('school locks follow the data: rarer where completion is low', () => {
    const lockedShare = (country: string) => {
      const lives = seeds(3000).map((s) => createLife(s)).filter((l) => l.country.id === country);
      const fork = SCENES.find((s) => s.id === 'school-fork')!.choices.find((c) => c.id === 'continue')!;
      return lives.filter((l) => fork.lock!(l)).length / lives.length;
    };
    expect(lockedShare('pakistan')).toBeGreaterThan(lockedShare('usa') + 0.4);
  });

  it('you must keep exactly one moment before moving on', () => {
    const life = createLife('DEMO');
    const view = viewStage(life)!;
    const r = choose(life, view.scene.choices.find((c) => !c.locked)!.id);
    expect(r.offered).toHaveLength(3);
    expect(viewStage(r.life)).toBeNull();
    expect(() => choose(r.life, view.scene.choices[0].id)).toThrow(StageOrderError);
    const kept = keep(r.life, r.offered[1].id);
    expect(kept.history[0].kept).toEqual(r.offered[1]);
    expect(() => keep(kept, r.offered[0].id)).toThrow(StageOrderError);
  });

  it('choices never change the birth layers', () => {
    for (const s of seeds(30)) {
      const a = play(s, 0);
      const b = play(s, 2);
      for (const key of ['country', 'sex', 'setting', 'wealth', 'given', 'cast', 'deathAge'] as const) {
        expect(a[key]).toEqual(b[key]);
      }
    }
  });

  it('the story told at the end is only what you kept', () => {
    const life = play('DEMO', 0, 1);
    const e = ending(life);
    expect(e.kept).toHaveLength(stagesFor(life).length);
    expect(e.kept.every((m) => m.id.endsWith('-world') || m.id.endsWith('-texture'))).toBe(true);
    expect(e.sameSecond).toHaveLength(3);
    expect(e.sources.length).toBeGreaterThan(1);
  });

  it('lives differ: many distinct scene paths and endings', () => {
    const paths = new Set<string>();
    const shapes = new Set<string>();
    for (const s of seeds(200)) {
      const l = play(s, s.length % 3);
      paths.add(l.history.map((h) => `${h.sceneId}:${h.choiceId}:${h.event ?? ''}`).join('|'));
      shapes.add(ending(l).shape);
    }
    expect(paths.size).toBeGreaterThan(180);
    expect(shapes.size).toBeGreaterThanOrEqual(4);
  });

  it('every scene can be reached by some life', () => {
    const seen = new Set<string>();
    for (const s of seeds(1500)) for (const p of [0, 1, 2]) play(s, p).history.forEach((h) => seen.add(h.sceneId));
    expect([...SCENES.map((s) => s.id)].filter((id) => !seen.has(id))).toEqual([]);
  });
});

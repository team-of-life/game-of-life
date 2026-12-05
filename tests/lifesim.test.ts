import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '../src/sim/countries';
import { playOut, POLICIES, randomPolicy } from '../src/lifesim/batch';
import { ELEMENTS } from '../src/lifesim/content/elements';
import { NEW_SCENES, SCENE_AFTER, SCENE_FOR, WORK } from '../src/lifesim/content/scenes';
import { baseIncome, DECISIONS, life, Session } from '../src/lifesim/engine';
import { scenesOf } from '../src/lifesim/graphics';
import { renderView } from '../src/lifesim/render';
import { createLife } from '../src/sim/life';
import { real } from '../src/sim/realdata';
import { simScene } from '../src/ui/pixel/direct';
import { sceneKeys } from '../src/ui/pixel/lifesim.js';
import { PLANS, STAGES, TUNING } from '../src/lifesim/tuning';
import type { PlanName } from '../src/lifesim/tuning';
import type { Outcome, View } from '../src/lifesim/types';

const seeds = (n: number, tag = 'T') => Array.from({ length: n }, (_, i) => `${tag}-${i}`);

/** Every screen of a life played by picking the first open card. */
function screens(seed: string, plan: PlanName = 'dense'): View[] {
  const out: View[] = [];
  const gen = life(seed, { plan, typical: false });
  let step = gen.next();
  while (!step.done) {
    out.push(step.value);
    step = gen.next(step.value.options ? step.value.options.findIndex((o) => o.open) : undefined);
  }
  return out;
}

describe('a life', () => {
  it('is the same for the same seed and the same choices', () => {
    for (const s of seeds(15)) expect(playOut(s, randomPolicy)).toEqual(playOut(s, randomPolicy));
  });

  it('ends for every way of playing and every plan', () => {
    for (const plan of Object.keys(PLANS) as PlanName[]) {
      for (const [name, policy] of Object.entries(POLICIES)) {
        for (const s of seeds(40, name)) {
          const r = playOut(s, policy, { plan });
          expect(r.deathAge).toBeGreaterThanOrEqual(0);
          // A life that ends before the first stage holds no decisions.
          if (r.deathAge < STAGES[0].from) expect(r.decisions).toEqual([]);
          expect(r.deathAge).toBeLessThanOrEqual(TUNING.death.oldest);
        }
      }
    }
  });

  it('can be born in every country in the data', () => {
    for (const c of COUNTRIES) {
      for (const s of seeds(3, c.id)) expect(playOut(s, randomPolicy, { birth: { country: c.id } }).country).toBe(c.id);
    }
  });

  it('is different every time', () => {
    // Lives that end in childhood hold few decisions or none, so they can match. Every longer life is its own.
    const grown = seeds(300).map((s) => playOut(s, randomPolicy)).filter((r) => r.deathAge >= 18);
    const paths = grown.map((r) => r.decisions.map((d) => `${d.id}:${d.option}`).join('>'));
    expect(paths.length).toBeGreaterThan(200);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('fits the 5 to 10 minute target when lived in full', () => {
    const full = seeds(300).map((s) => playOut(s, randomPolicy)).filter((r) => r.deathAge >= 65);
    expect(full.length).toBeGreaterThan(50);
    for (const r of full) {
      expect(r.seconds).toBeGreaterThanOrEqual(300);
      expect(r.seconds).toBeLessThanOrEqual(600);
    }
  });
});

describe('what the player sees', () => {
  const all = seeds(120).flatMap((s) => screens(s));
  const decisions = all.filter((v) => v.kind === 'decision');

  it('never shows more than three cards, and never only closed doors', () => {
    for (const v of decisions) {
      expect(v.options!.length, v.decision!.id).toBeGreaterThanOrEqual(2);
      expect(v.options!.length, v.decision!.id).toBeLessThanOrEqual(3);
      expect(v.options!.some((o) => o.open), v.decision!.id).toBe(true);
    }
  });

  it('keeps cards and moments short', () => {
    for (const v of decisions) {
      expect(v.lines[0].text.split(/\s+/).length, v.lines[0].text).toBeLessThanOrEqual(28);
      for (const o of v.options!) expect(o.tags.length, o.label).toBeLessThanOrEqual(3);
    }
  });

  it('says why a door is closed', () => {
    const closed = decisions.flatMap((v) => v.options!).filter((o) => !o.open);
    expect(closed.length).toBeGreaterThan(0);
    for (const o of closed) expect(o.reason).toMatch(/^Not open: /);
  });

  it('always shows money as an amount and keeps stats on the 0 to 10 scale', () => {
    for (const v of all) {
      expect(Number.isFinite(v.status.money.savings)).toBe(true);
      expect(v.status.money.income).toBeGreaterThan(0);
      for (const value of Object.values(v.status.stats)) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(10);
        expect(Number.isInteger(value)).toBe(true);
      }
    }
  });

  it('leaves no empty slot in any text', () => {
    for (const v of all) {
      const text = [v.title, ...v.lines.map((l) => l.text), ...(v.options ?? []).flatMap((o) => [o.label, o.reason ?? '', ...o.detail])].join(' ');
      expect(text).not.toMatch(/[{}]|undefined|NaN/);
    }
  });

  it('shows typical marks when asked', () => {
    const session = new Session('TYPICAL');
    expect(session.view!.status.typical).not.toBeNull();
  });
});

describe('the content', () => {
  const outcomes = (d: (typeof DECISIONS)[number]): Outcome[] => d.options.flatMap((o) => [o, ...(o.gamble ? [o.gamble.lose] : [])]);

  it('has unique ids', () => {
    expect(new Set(DECISIONS.map((d) => d.id)).size).toBe(DECISIONS.length);
    for (const d of DECISIONS) expect(new Set(d.options.map((o) => o.id)).size, d.id).toBe(d.options.length);
  });

  it('only shows things that are in the graphics catalogue', () => {
    for (const d of DECISIONS) {
      const ids = [...(d.shows ?? []), ...outcomes(d).flatMap((o) => [...(o.shows ?? []), ...(o.hides ?? []), ...(o.adds?.shows ?? [])])];
      for (const id of ids) expect(ELEMENTS[id], `${d.id} shows ${id}`).toBeDefined();
    }
  });

  it('gives every decision at least one card that needs nothing', () => {
    for (const d of DECISIONS) {
      const free = d.options.filter((o) => !o.requires && !o.lock && !o.cost);
      expect(free.length, d.id).toBeGreaterThan(0);
    }
  });

  it('fills every slot of a life lived in full', () => {
    const slots = Object.values(PLANS.dense).flat().length;
    const full = seeds(600, 'F').map((s) => playOut(s, randomPolicy)).filter((r) => r.deathAge >= 76);
    expect(full.length).toBeGreaterThan(100);
    for (const r of full) expect(r.decisions.length, r.seed).toBe(slots);
  });
});

describe('rewards and penalties', () => {
  const runs = (name: string) => seeds(400, 'R').map((s) => playOut(s, POLICIES[name]));
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

  it('rewards looking after Health with a longer life', () => {
    expect(mean(runs('health').map((r) => r.deathAge))).toBeGreaterThan(mean(runs('money').map((r) => r.deathAge)) + 3);
  });

  it('gives each way of playing the most of what it seeks, and no way the most of everything', () => {
    const by = Object.fromEntries(['health', 'bonds', 'knowledge', 'joy'].map((n) => [n, runs(n)]));
    for (const stat of ['health', 'bonds', 'knowledge', 'joy'] as const) {
      const best = Object.entries(by).sort((a, b) => mean(b[1].map((r) => r.stats[stat])) - mean(a[1].map((r) => r.stats[stat])))[0][0];
      expect(best, `most ${stat}`).toBe(stat);
    }
  });

  it('refuses a closed card', () => {
    for (const s of seeds(200, 'C')) {
      const gen = life(s, { typical: false });
      let step = gen.next();
      while (!step.done) {
        const closed = step.value.options?.findIndex((o) => !o.open) ?? -1;
        if (closed >= 0) {
          expect(() => gen.next(closed)).toThrow(/not open/);
          return;
        }
        step = gen.next(step.value.options ? 0 : undefined);
      }
    }
    throw new Error('no closed card found in 200 lives');
  });
});

describe('the team data', () => {
  it('draws births from far more than the eight hand-written countries', () => {
    const seen = new Set(seeds(300, 'SPREAD').map((s) => playOut(s, randomPolicy).country));
    expect(seen.size).toBeGreaterThan(30);
  });

  it('scales money by each country’s GDP per person', () => {
    for (const c of COUNTRIES) expect(baseIncome(c)).toBe(real(c.iso3).gdp);
  });

  it('shows money as an amount on the first screen', () => {
    const session = new Session('SCREEN', { typical: false });
    expect(renderView(session.view!).join('\n')).toMatch(/Money\s+\$[\d,]+ (saved|owed)/);
  });
});

describe('the scenes', () => {
  const known = new Set([...sceneKeys(), ...Object.keys(NEW_SCENES), WORK]);

  it('names a scene for every decision, drawn or listed as new', () => {
    for (const d of DECISIONS) {
      const sc = scenesOf(d);
      for (const scene of [sc.before, ...sc.after.values()]) expect(known.has(scene), `${d.id}: ${scene}`).toBe(true);
    }
  });

  it('only names decisions and cards that exist', () => {
    const ids = new Set(DECISIONS.map((d) => d.id));
    const cards = new Set(DECISIONS.flatMap((d) => d.options.map((o) => `${d.id}.${o.id}`)));
    for (const id of Object.keys(SCENE_FOR)) expect(ids.has(id), id).toBe(true);
    for (const id of Object.keys(SCENE_AFTER)) expect(cards.has(id), id).toBe(true);
  });

  it('gives the illustrated game a drawn scene for every decision and card', () => {
    const born = createLife('SCENES');
    for (const d of DECISIONS) {
      for (const card of ['', ...d.options.map((o) => o.id)]) expect(sceneKeys(), `${d.id}.${card}`).toContain(simScene(born, d.id, card));
    }
  });

  it('does not list a scene as new once it is drawn', () => {
    for (const key of Object.keys(NEW_SCENES)) expect(sceneKeys()).not.toContain(key);
  });
});

import { stream } from '../sim/rng.ts';
import type { Rng } from '../sim/rng.ts';
import { COUNTRIES } from '../sim/countries.ts';
import { baseIncome, DECISIONS, formatMoney, life } from './engine.ts';
import type { LifeOptions } from './engine.ts';
import { TUNING } from './tuning.ts';
import type { PlanName } from './tuning.ts';
import type { Delta, OptionView, StatKey, Summary, View } from './types.ts';

/**
 * Automatic players, and a report over many lives. This is the tool for
 * tuning: change a number in `tuning.ts` or a decision in `content/`, run the
 * report again and compare.
 */

export type Policy = (view: View, rng: Rng) => number;

const openIndexes = (options: OptionView[]) => options.map((o, i) => (o.open ? i : -1)).filter((i) => i >= 0);

export const randomPolicy: Policy = (view, rng) => {
  const open = openIndexes(view.options!);
  return open[Math.floor(rng() * open.length)];
};

/** Always takes the card that looks best for one thing. Money counts ten times a year's typical income per point. */
function seeking(weights: Delta): Policy {
  return (view, rng) => {
    const open = openIndexes(view.options!);
    if (view.kind === 'keep') return open[Math.floor(rng() * open.length)];
    let best = open[0];
    let bestScore = -Infinity;
    for (const i of open) {
      const p = view.options![i].preview;
      const score = (['health', 'bonds', 'knowledge', 'joy'] as StatKey[]).reduce((sum, k) => sum + (p[k] ?? 0) * (weights[k] ?? 0), 0) + (p.money ?? 0) * 10 * (weights.money ?? 0) + rng() * 0.01;
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
    return best;
  };
}

export const POLICIES: Record<string, Policy> = {
  random: randomPolicy,
  health: seeking({ health: 1, bonds: 0.1, knowledge: 0.1, joy: 0.1, money: 0.1 }),
  money: seeking({ money: 1, health: 0.1, bonds: 0.1, knowledge: 0.1, joy: 0.1 }),
  bonds: seeking({ bonds: 1, health: 0.1, knowledge: 0.1, joy: 0.1, money: 0.1 }),
  knowledge: seeking({ knowledge: 1, health: 0.1, bonds: 0.1, joy: 0.1, money: 0.1 }),
  joy: seeking({ joy: 1, health: 0.1, bonds: 0.1, knowledge: 0.1, money: 0.1 }),
  balanced: seeking({ health: 1, bonds: 1, knowledge: 1, joy: 1, money: 1 }),
};

export function playOut(seed: string, policy: Policy, opts: LifeOptions = {}): Summary {
  const rng = stream(seed, 'policy');
  const gen = life(seed, { typical: false, ...opts });
  let step = gen.next();
  let guard = 0;
  while (!step.done) {
    step = gen.next(step.value.options ? policy(step.value, rng) : undefined);
    if (++guard > 400) throw new Error(`Life ${seed} did not end`);
  }
  return step.value;
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const pct = (n: number, of: number) => (of ? `${Math.round((100 * n) / of)}%` : '-');
const quantile = (xs: number[], q: number) => {
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] : 0;
};
const fixed = (n: number, d = 1) => n.toFixed(d);

function table(head: string[], rows: (string | number)[][]): string[] {
  const all = [head, ...rows.map((r) => r.map(String))];
  const width = head.map((_, i) => Math.max(...all.map((r) => r[i].length)));
  const line = (r: string[]) => r.map((c, i) => (i === 0 ? c.padEnd(width[i]) : c.padStart(width[i]))).join('  ');
  return [line(head), width.map((w) => '-'.repeat(w)).join('  '), ...all.slice(1).map(line)];
}

export interface BatchOptions {
  lives: number;
  plan: PlanName;
  seed: string;
}

export function runBatch(policy: string, opts: BatchOptions): Summary[] {
  return Array.from({ length: opts.lives }, (_, i) => playOut(`${opts.seed}-${i}`, POLICIES[policy], { plan: opts.plan }));
}

/** A plain-text report over many simulated lives. */
export function report(opts: BatchOptions): string {
  const out: string[] = [];
  const say = (...lines: string[]) => out.push(...lines);
  const runs: Record<string, Summary[]> = {};
  for (const name of Object.keys(POLICIES)) runs[name] = runBatch(name, opts);
  const random = runs.random;
  const n = random.length;

  say(`SIMULATION REPORT: ${n} lives per player type, plan "${opts.plan}", seed "${opts.seed}"`, '');

  say('1. Length of play (random choices)');
  const secs = random.map((r) => r.seconds);
  const decs = random.map((r) => r.decisions.length);
  say(
    `   Decisions per life: average ${fixed(mean(decs))}, a full life ${Math.max(...decs)}.`,
    `   Estimated play time: average ${fixed(mean(secs) / 60)} min; shortest ${fixed(Math.min(...secs) / 60)}, longest ${fixed(Math.max(...secs) / 60)}.`,
    `   Lives inside the 5 to 10 minute target: ${pct(secs.filter((x) => x >= 300 && x <= 600).length, n)}; shorter: ${pct(secs.filter((x) => x < 300).length, n)}; longer: ${pct(secs.filter((x) => x > 600).length, n)}.`,
    `   (Assumes ${TUNING.seconds.turning}s per turning point, ${TUNING.seconds.everyday}s per everyday choice, ${TUNING.seconds.event}s per event. These are guesses.)`,
    '',
  );

  // Births follow the world's, so most countries get few lives. The tables show the most common ones.
  const born = (id: string) => random.filter((r) => r.country === id).length;
  const shown = COUNTRIES.filter((c) => born(c.id) > 0).sort((a, b) => born(b.id) - born(a.id)).slice(0, 12);
  const drawn = new Set(random.map((r) => r.country)).size;

  say(`2. Length of life against the data (random choices; the 12 countries with most births, of ${drawn} drawn)`);
  say(
    ...table(
      ['Country', 'Lives', 'Life expectancy', 'Simulated mean', 'Died before 5', 'Died before 18', 'Died before 50'],
      [
        ...shown.map((c): (string | number)[] => {
          const mine = random.filter((r) => r.country === c.id);
          return [c.name, mine.length, c.society.lifeExpectancy.value, fixed(mean(mine.map((r) => r.deathAge))), pct(mine.filter((r) => r.deathAge < 5).length, mine.length), pct(mine.filter((r) => r.deathAge < 18).length, mine.length), pct(mine.filter((r) => r.deathAge < 50).length, mine.length)];
        }),
        ['All births', n, fixed(mean(random.map((r) => r.expected))), fixed(mean(random.map((r) => r.deathAge))), pct(random.filter((r) => r.deathAge < 5).length, n), pct(random.filter((r) => r.deathAge < 18).length, n), pct(random.filter((r) => r.deathAge < 50).length, n)],
      ],
    ).map((l) => `   ${l}`),
    '',
  );

  say('3. Does one way of playing beat the others? (averages at the end of life)');
  say(
    ...table(
      ['Player', 'Age', 'Health', 'Bonds', 'Knowledge', 'Joy', 'Savings (years of income)', 'Crises', 'Strained stages'],
      Object.entries(runs).map(([name, list]) => [
        name,
        fixed(mean(list.map((r) => r.deathAge))),
        fixed(mean(list.map((r) => r.stats.health))),
        fixed(mean(list.map((r) => r.stats.bonds))),
        fixed(mean(list.map((r) => r.stats.knowledge))),
        fixed(mean(list.map((r) => r.stats.joy))),
        fixed(mean(list.map((r) => r.savings / baseIncome(COUNTRIES.find((c) => c.id === r.country)!))), 2),
        fixed(mean(list.map((r) => r.crises)), 2),
        fixed(mean(list.map((r) => r.strained)), 2),
      ]),
    ).map((l) => `   ${l}`),
    '   Savings are in years of typical income for the country, so that rich and poor countries can share a column.',
    '',
  );

  say('4. Rewards and penalties (random choices)');
  const withCrisis = random.filter((r) => r.crises > 0).length;
  const closed = random.flatMap((r) => r.decisions).filter((d) => d.closed > 0).length;
  const total = random.flatMap((r) => r.decisions).length;
  say(
    `   Lives with at least one crisis: ${pct(withCrisis, n)}. Crises per life: ${fixed(mean(random.map((r) => r.crises)), 2)}.`,
    `   Decisions that showed at least one closed door: ${pct(closed, total)}.`,
    `   Blows softened by a strong stat, per life: ${fixed(mean(random.map((r) => r.softened)), 2)}.`,
    `   Habits formed per life: ${fixed(mean(random.map((r) => r.habits)), 2)}. Stages lived under strain: ${fixed(mean(random.map((r) => r.strained)), 2)}.`,
    '',
  );
  const crisisKinds = new Map<string, number>();
  for (const d of random.flatMap((r) => r.decisions)) if (d.type === 'crisis') crisisKinds.set(d.id, (crisisKinds.get(d.id) ?? 0) + 1);
  say(`   Crises by kind, per 100 lives: ${[...crisisKinds.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k.replace('crisis-', '')} ${fixed((100 * v) / n, 0)}`).join(', ') || 'none'}.`, '');

  say('5. Money (random choices; scaled by GDP per person, PPP)');
  say(
    ...table(
      ['Country', 'Typical income', 'Savings at death: low', 'median', 'high', 'Died in debt'],
      shown.map((c) => {
        const mine = random.filter((r) => r.country === c.id).map((r) => r.savings);
        return [c.name, formatMoney(baseIncome(c)), formatMoney(quantile(mine, 0.1)), formatMoney(quantile(mine, 0.5)), formatMoney(quantile(mine, 0.9)), pct(mine.filter((x) => x < 0).length, mine.length)];
      }),
    ).map((l) => `   ${l}`),
    '',
  );

  say('6. Uniqueness (random choices)');
  const paths = new Set(random.map((r) => r.decisions.map((d) => `${d.id}:${d.option}`).join('>')));
  const sets = random.slice(0, 200).map((r) => new Set(r.decisions.map((d) => d.id)));
  const overlaps: number[] = [];
  for (let i = 0; i < sets.length; i++) {
    for (let j = i + 1; j < sets.length; j++) {
      const shared = [...sets[i]].filter((x) => sets[j].has(x)).length;
      overlaps.push(shared / (sets[i].size + sets[j].size - shared || 1));
    }
  }
  say(
    `   Different lives (by decisions and choices made): ${paths.size} of ${n}.`,
    `   Two random lives share ${pct(mean(overlaps) * 100, 100)} of their decisions on average.`,
    '',
  );

  say('7. How often each decision appears (random choices, per 100 lives) and what gets chosen');
  const seen = new Map<string, Map<string, number>>();
  for (const d of random.flatMap((r) => r.decisions)) {
    const m = seen.get(d.id) ?? new Map<string, number>();
    m.set(d.option, (m.get(d.option) ?? 0) + 1);
    seen.set(d.id, m);
  }
  const rows = DECISIONS.map((d) => {
    const m = seen.get(d.id);
    const count = m ? [...m.values()].reduce((a, b) => a + b, 0) : 0;
    const picks = m ? [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pct(v, count)}`).join(', ') : '';
    return { type: d.type, id: d.id, count, picks };
  });
  say(...table(['Type', 'Decision', 'Per 100 lives', 'Choices'], rows.sort((a, b) => a.type.localeCompare(b.type) || b.count - a.count).map((r) => [r.type, r.id, fixed((100 * r.count) / n, 0), r.picks])).map((l) => `   ${l}`));
  const never = rows.filter((r) => r.count === 0).map((r) => r.id);
  say('', `   Never appeared: ${never.length ? never.join(', ') : 'none'}.`);

  return out.join('\n');
}

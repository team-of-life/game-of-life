// Plays one life as text.
//   node tools/life-play.ts [SEED] [--plan dense|even|full] [--country NGA] [--auto random|health|money|bonds|knowledge|joy|balanced]
// Without --auto you choose by typing a number. With it, the whole life is printed.
import { createInterface } from 'node:readline/promises';
import { COUNTRIES } from '../src/sim/countries.ts';
import { stream } from '../src/sim/rng.ts';
import { POLICIES } from '../src/lifesim/batch.ts';
import { Session } from '../src/lifesim/engine.ts';
import { LEGEND, renderView } from '../src/lifesim/render.ts';
import type { PlanName } from '../src/lifesim/tuning.ts';

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const flagged = new Set(['plan', 'country', 'auto'].flatMap((n) => (flag(n) ? [`--${n}`, flag(n)!] : [])));
const seed = args.find((a) => !flagged.has(a)) ?? `LIFE-${Date.now().toString(36)}`;
const auto = flag('auto');
if (auto && !(auto in POLICIES)) throw new Error(`Unknown player "${auto}". Use one of: ${Object.keys(POLICIES).join(', ')}`);

// --country takes a three-letter code (NGA) or the game's own id for the country.
const asked = flag('country');
const country = asked ? COUNTRIES.find((c) => c.iso3 === asked.toUpperCase() || c.id === asked.toLowerCase()) : undefined;
if (asked && !country) throw new Error(`Unknown country "${asked}". Use a three-letter code such as NGA.`);
const session = new Session(seed, { plan: (flag('plan') ?? 'dense') as PlanName, birth: country ? { country: country.id } : undefined });
const rl = auto ? null : createInterface({ input: process.stdin, output: process.stdout });
const rng = stream(seed, 'policy');

console.log(`Seed: ${seed}   ${LEGEND}\n`);
while (session.view) {
  const v = session.view;
  console.log(renderView(v).join('\n'));
  if (v.options) {
    let index: number;
    if (auto) {
      index = POLICIES[auto](v, rng);
      console.log(`\n> ${index + 1}`);
    } else {
      for (;;) {
        const answer = (await rl!.question('\nYour choice: ')).trim();
        index = Number(answer) - 1;
        if (v.options[index]?.open) break;
        console.log(v.options[index] ? 'That door is closed.' : `Type a number from 1 to ${v.options.length}.`);
      }
    }
    session.choose(index);
  } else {
    if (!auto) await rl!.question('\n[Enter] ');
    session.next();
  }
  console.log('\n' + '─'.repeat(72) + '\n');
}
rl?.close();
const s = session.summary!;
console.log(`Estimated play time: ${(s.seconds / 60).toFixed(1)} minutes over ${s.decisions.length} decisions.`);

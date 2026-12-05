// Runs many simulated lives and prints the tuning report.
//   node tools/life-report.ts [--lives 2000] [--plan dense|even|full] [--seed NAME]
import { report } from '../src/lifesim/batch.ts';
import { PLANS } from '../src/lifesim/tuning.ts';
import type { PlanName } from '../src/lifesim/tuning.ts';

const args = process.argv.slice(2);
const arg = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const plan = arg('plan', 'dense');
if (!(plan in PLANS)) throw new Error(`Unknown plan "${plan}". Use one of: ${Object.keys(PLANS).join(', ')}`);
console.log(report({ lives: Number(arg('lives', '2000')), plan: plan as PlanName, seed: arg('seed', 'REPORT') }));

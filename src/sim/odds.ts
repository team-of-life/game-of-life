import type { Life, Stat } from './types';

export type Lock = { reason: string; why: Stat | null };

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export const band = (l: Life): 'poor' | 'middle' | 'rich' => (l.wealth <= 2 ? 'poor' : l.wealth >= 4 ? 'rich' : 'middle');
export const home = (l: Life): string => l.country.texture.homes[l.setting][band(l)];
export const girlOrBoy = (l: Life) => (l.sex === 'female' ? 'girls' : 'boys');
export const where = (l: Life) => (l.setting === 'city' ? `a city in ${l.country.name}` : `the countryside of ${l.country.name}`);
export const wealthWords = (l: Life) => ['the poorest fifth', 'a poor', 'a middle-income', 'a comfortable', 'the richest fifth'][l.wealth - 1];
export const householdPhrase = (l: Life) =>
  l.wealth === 1 ? 'one of the poorest households' : l.wealth === 5 ? 'one of the richest households' : `${wealthWords(l)} household`;

/** Rounded national rate, then shifted by household wealth and city or countryside. */
export function schoolOdds(l: Life): number {
  const base = l.country.society.secondaryCompletion[l.sex].value;
  return clamp(base + (l.wealth - 3) * 15 + (l.setting === 'city' ? 8 : -8), 3, 98);
}

export function workOdds(l: Life): number {
  if (l.sex === 'male') return 95;
  const base = l.country.society.womenInPaidWork.value;
  return clamp(base + (l.wealth - 3) * 4 + (l.setting === 'city' ? 6 : -6), 5, 95);
}

export function leaveOdds(l: Life): number {
  const base = { strong: 85, medium: 50, weak: 22 }[l.country.politics.passport];
  return clamp(base + (l.wealth - 3) * 14, 3, 97);
}

export function pensionOdds(l: Life): number {
  return clamp(l.country.economy.pension.value + (l.wealth - 3) * 10, 1, 99);
}

export function schoolLock(l: Life): Lock | null {
  const odds = schoolOdds(l);
  if (l.luck.school * 100 <= odds) return null;
  const why = l.country.society.secondaryCompletion[l.sex];
  const cost = l.country.economy.schoolCost === 'free' ? 'Lessons are free, but' : 'The fees are small, but';
  return {
    reason: `${cost} the nearest upper school is far, and your family needs your hands. In ${l.country.name}, about ${why.value}% ${why.what}; from ${householdPhrase(l)} in ${l.setting === 'city' ? 'the city' : 'the countryside'}, your odds were nearer ${Math.round(odds)}%.`,
    why,
  };
}

export function workLock(l: Life): Lock | null {
  if (l.sex === 'male' || l.luck.work * 100 <= workOdds(l)) return null;
  const why = l.country.society.womenInPaidWork;
  return {
    reason: `Paid work away from home is out of reach for you right now: the hours, the travel and who would mind the house. In ${l.country.name}, about ${why.value}% ${why.what}.`,
    why,
  };
}

export function leaveLock(l: Life): Lock | null {
  if (l.luck.leave * 100 <= leaveOdds(l)) return null;
  const passport = l.country.politics.passport;
  const visa = passport === 'weak' ? 'Few countries let a passport like yours in without a visa, and the visa fee alone' : 'The ticket and the deposit';
  return { reason: `${visa} costs more than your household earns in months.`, why: null };
}

export function pensionLock(l: Life): Lock | null {
  if (l.luck.pension * 100 <= pensionOdds(l)) return null;
  const why = l.country.economy.pension;
  return {
    reason: `There is no pension coming to you. In ${l.country.name}, about ${why.value}% ${why.what}.`,
    why,
  };
}

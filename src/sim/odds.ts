import { tx } from './i18n';
import { noun } from './th-nouns';
import type { Life, Stat } from './types';

export type Lock = { reason: string; why: Stat | null };

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export const band = (l: Life): 'poor' | 'middle' | 'rich' => (l.wealth <= 2 ? 'poor' : l.wealth >= 4 ? 'rich' : 'middle');
export const home = (l: Life): string => noun(l.country.texture.homes[l.setting][band(l)]);
export const girlOrBoy = (l: Life) => (l.sex === 'female' ? tx('girls', 'เด็กผู้หญิง') : tx('boys', 'เด็กผู้ชาย'));
export const where = (l: Life) =>
  l.setting === 'city' ? tx(`a city in ${l.country.name}`, `เมืองหนึ่งใน${l.country.name}`) : tx(`the countryside of ${l.country.name}`, `ชนบทของ${l.country.name}`);
export const wealthWords = (l: Life) =>
  tx(
    ['the poorest fifth', 'a poor', 'a middle-income', 'a comfortable', 'the richest fifth'][l.wealth - 1],
    ['กลุ่มที่จนที่สุดหนึ่งในห้า', 'ยากจน', 'รายได้ปานกลาง', 'มีอันจะกิน', 'กลุ่มที่รวยที่สุดหนึ่งในห้า'][l.wealth - 1],
  );
export const householdPhrase = (l: Life) =>
  tx(
    l.wealth === 1 ? 'one of the poorest households' : l.wealth === 5 ? 'one of the richest households' : `${wealthWords(l)} household`,
    l.wealth === 1 ? 'ครอบครัวที่จนที่สุดกลุ่มหนึ่ง' : l.wealth === 5 ? 'ครอบครัวที่รวยที่สุดกลุ่มหนึ่ง' : `ครอบครัว${wealthWords(l)}`,
  );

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
  const free = l.country.economy.schoolCost === 'free';
  const cost = free ? tx('Lessons are free, but', 'ค่าเรียนไม่ต้องจ่าย แต่') : tx('The fees are small, but', 'ค่าเทอมไม่แพง แต่');
  return {
    reason: tx(
      `${cost} the nearest upper school is far, and your family needs your hands. In ${l.country.name}, about ${why.value}% ${why.what}; from ${householdPhrase(l)} in ${l.setting === 'city' ? 'the city' : 'the countryside'}, your odds were nearer ${Math.round(odds)}%.`,
      `${cost}โรงเรียนมัธยมปลายที่ใกล้ที่สุดก็อยู่ไกล และครอบครัวยังต้องการแรงของคุณ ใน${l.country.name} ราว ${why.value}% ${why.what} แต่สำหรับ${householdPhrase(l)}${l.setting === 'city' ? 'ในเมือง' : 'ในชนบท'} โอกาสของคุณใกล้เคียง ${Math.round(odds)}% มากกว่า`,
    ),
    why,
  };
}

export function workLock(l: Life): Lock | null {
  if (l.sex === 'male' || l.luck.work * 100 <= workOdds(l)) return null;
  const why = l.country.society.womenInPaidWork;
  return {
    reason: tx(
      `Paid work away from home is out of reach for you right now: the hours, the travel and who would mind the house. In ${l.country.name}, about ${why.value}% ${why.what}.`,
      `งานที่มีค่าจ้างนอกบ้านยังเกินเอื้อมสำหรับคุณในตอนนี้ ทั้งชั่วโมงทำงาน การเดินทาง และใครจะอยู่ดูแลบ้าน ใน${l.country.name} ราว ${why.value}% ${why.what}`,
    ),
    why,
  };
}

export function leaveLock(l: Life): Lock | null {
  if (l.luck.leave * 100 <= leaveOdds(l)) return null;
  const passport = l.country.politics.passport;
  const reason =
    passport === 'weak'
      ? tx(
          'Few countries let a passport like yours in without a visa, and the visa fee alone costs more than your household earns in months.',
          'มีไม่กี่ประเทศที่ให้คนถือพาสปอร์ตแบบคุณเข้าได้โดยไม่ต้องมีวีซ่า และค่าวีซ่าอย่างเดียวก็แพงกว่าที่ครอบครัวคุณหาได้ในหลายเดือน',
        )
      : tx('The ticket and the deposit costs more than your household earns in months.', 'ค่าตั๋วกับเงินมัดจำแพงกว่าที่ครอบครัวคุณหาได้ในหลายเดือน');
  return { reason, why: null };
}

export function pensionLock(l: Life): Lock | null {
  if (l.luck.pension * 100 <= pensionOdds(l)) return null;
  const why = l.country.economy.pension;
  return {
    reason: tx(`There is no pension coming to you. In ${l.country.name}, about ${why.value}% ${why.what}.`, `ไม่มีเงินบำนาญรอคุณอยู่ ใน${l.country.name} ราว ${why.value}% ${why.what}`),
    why,
  };
}

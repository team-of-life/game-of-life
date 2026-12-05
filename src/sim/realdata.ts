// Real per-country statistics from the team data pipeline (data/game/<ISO3>.json, built from UN WPP 2024,
// World Bank WDI, WHO GHE 2019 and Our World in Data), compacted by scripts/build-world.mjs into src/data/world.json.
import WORLD_JSON from '../data/world.json';
import type { Rng } from './rng';

type SexKey = 'F' | 'M';

export interface WorldSex {
  e0: number;
  qx: number[];
  /** One row per age band; per-mille shares in `labels` order. */
  causes: number[][];
}

export interface WorldCountry {
  iso3: string;
  name: string;
  nameTh: string;
  region: string;
  scene: string;
  /** Share of the world's births. */
  w: number;
  births: number;
  gdp: number;
  gini: number;
  lfpF: number;
  tfr: number;
  urban: number;
  usec: number;
  lsec: number;
  /** Share of national income held by each fifth of the population, poorest first. */
  quint: number[];
  /** Boys born per girl. */
  srb: number;
  /** Share of adults who smoke. */
  smoke: number;
  unemp: { F: number; M: number };
  /** Share of employment in agriculture, industry and services. */
  sector: [number, number, number];
  /** Fields whose value the pipeline filled from peers or a regional median, not observed data. */
  est: string[];
  year: number;
  F: WorldSex;
  M: WorldSex;
}

interface World {
  ageStart: number[];
  ageSpan: number[];
  bands: string[];
  labels: string[];
  countries: WorldCountry[];
}

export const WORLD = WORLD_JSON as World;
const BY_ISO3 = new Map(WORLD.countries.map((c) => [c.iso3, c]));

export const SOURCE_NAMES: Record<string, string> = {
  wpp: 'UN World Population Prospects 2024',
  wdi: 'World Bank World Development Indicators',
  who: 'WHO Global Health Estimates 2019',
  owid: 'Our World in Data',
};

export function real(iso3: string): WorldCountry {
  const c = BY_ISO3.get(iso3);
  if (!c) throw new Error(`No data for country "${iso3}"`);
  return c;
}

/** True when the pipeline had no observed value for this field and filled the gap. */
export const isEstimated = (iso3: string, field: string): boolean => real(iso3).est.includes(field);

/** Chance that a birth in this country is a boy, from the sex ratio at birth. */
export const boyShare = (iso3: string): number => {
  const srb = real(iso3).srb;
  return srb / (1 + srb);
};

/**
 * GDP per person (PPP, per year) for one fifth of the population: the country's GDP per person scaled by
 * that fifth's share of income. It is a measure of the economy around the household, not of its earnings.
 */
export function incomeOfFifth(iso3: string, wealth: 1 | 2 | 3 | 4 | 5): number {
  const c = real(iso3);
  return Math.round(c.gdp * c.quint[wealth - 1] * 5);
}

export const sexKey = (sex: 'female' | 'male'): SexKey => (sex === 'female' ? 'F' : 'M');

/** Household wealth nudges mortality within the 0.7x to 1.4x range the data design allows. */
export const WEALTH_MORTALITY = [1.35, 1.15, 1, 0.88, 0.75] as const;

/** Draws an age at death by walking the country's life table for this sex. */
export function drawDeathAge(iso3: string, sex: 'female' | 'male', wealth: 1 | 2 | 3 | 4 | 5, rng: Rng): number {
  const qx = real(iso3)[sexKey(sex)].qx;
  const k = WEALTH_MORTALITY[wealth - 1];
  for (let i = 0; i < qx.length; i++) {
    const open = WORLD.ageSpan[i] < 0;
    const q = open ? 1 : Math.min(1, qx[i] * k);
    if (rng() < q) {
      const span = open ? 10 : WORLD.ageSpan[i];
      return Math.min(110, WORLD.ageStart[i] + Math.floor(rng() * span));
    }
  }
  return 105;
}

/** Draws a cause of death from the WHO mix for this sex and age band. */
export function drawCause(iso3: string, sex: 'female' | 'male', age: number, rng: Rng): string {
  const rows = real(iso3)[sexKey(sex)].causes;
  let band = WORLD.bands.findIndex((b) => {
    if (b.endsWith('+')) return age >= parseInt(b, 10);
    const [lo, hi] = b.split('-').map(Number);
    return age >= lo && age < hi;
  });
  if (band < 0) band = rows.length - 1;
  const row = rows[band];
  let r = rng() * row.reduce((s, x) => s + x, 0);
  let last = 0;
  for (let i = 0; i < row.length; i++) {
    if (row[i] <= 0) continue;
    last = i;
    r -= row[i];
    if (r <= 0) return WORLD.labels[i];
  }
  return WORLD.labels[last];
}

export const CAUSE_TH: Record<string, string> = {
  'Cardiovascular diseases': 'โรคหัวใจและหลอดเลือด',
  'Congenital anomalies': 'ความผิดปกติแต่กำเนิด',
  'Diabetes mellitus': 'โรคเบาหวาน',
  'Digestive diseases': 'โรคระบบทางเดินอาหาร',
  'Endocrine, blood, immune disorders': 'โรคต่อมไร้ท่อ เลือด และภูมิคุ้มกัน',
  'Genitourinary diseases': 'โรคไตและระบบทางเดินปัสสาวะ',
  'Infectious and parasitic diseases': 'โรคติดเชื้อและปรสิต',
  'Intentional injuries': 'การบาดเจ็บจากความรุนแรง',
  'Malignant neoplasms': 'มะเร็ง',
  'Maternal conditions': 'ภาวะแทรกซ้อนจากการตั้งครรภ์และคลอด',
  'Mental and substance use disorders': 'ความผิดปกติทางจิตและการใช้สารเสพติด',
  'Musculoskeletal diseases': 'โรคกระดูกและกล้ามเนื้อ',
  'Neonatal conditions': 'ภาวะแทรกซ้อนในทารกแรกเกิด',
  'Neurological conditions': 'โรคทางระบบประสาท',
  'Nutritional deficiencies': 'ภาวะขาดสารอาหาร',
  'Oral conditions': 'โรคในช่องปาก',
  'Other neoplasms': 'เนื้องอกชนิดอื่น',
  'Respiratory diseases': 'โรคระบบทางเดินหายใจ',
  'Respiratory infections': 'การติดเชื้อทางเดินหายใจ',
  'Sense organ diseases': 'โรคของอวัยวะรับสัมผัส',
  'Skin diseases': 'โรคผิวหนัง',
  'Sudden infant death syndrome': 'ภาวะทารกเสียชีวิตกะทันหัน',
  'Unintentional injuries': 'อุบัติเหตุ',
};

export const REAL_SOURCES = {
  wpp: 'UN World Population Prospects 2024',
  wdi: 'World Bank WDI',
  owid: 'Our World in Data',
} as const;

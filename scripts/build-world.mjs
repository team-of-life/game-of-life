// Builds src/data/world.json: a compact copy of data/game/*.json with only the fields the game reads.
// Cause shares are stored per mille, one array per age band in `labels` order.
// Run: node scripts/build-world.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const index = read('data/game/index.json');

const enNames = new Intl.DisplayNames('en', { type: 'region' });
const thNames = new Intl.DisplayNames('th', { type: 'region' });
const iso2ByName = new Map();
for (let a = 65; a <= 90; a++)
  for (let b = 65; b <= 90; b++) {
    const code = String.fromCharCode(a, b);
    const name = enNames.of(code);
    if (name && name !== code) iso2ByName.set(name.toLowerCase(), code);
  }
const ISO2_FIX = {
  BHS: 'BS', CIV: 'CI', COD: 'CD', COG: 'CG', CPV: 'CV', CUW: 'CW', CZE: 'CZ', EGY: 'EG', FSM: 'FM', GMB: 'GM',
  HKG: 'HK', IRN: 'IR', KGZ: 'KG', KNA: 'KN', KOR: 'KR', LAO: 'LA', LCA: 'LC', MAC: 'MO', MAF: 'MF', MKD: 'MK',
  MMR: 'MM', PRK: 'KP', PSE: 'PS', RUS: 'RU', SVK: 'SK', SXM: 'SX', SYR: 'SY', TLS: 'TL', TUR: 'TR', VCT: 'VC',
  VEN: 'VE', VGB: 'VG', VIR: 'VI', YEM: 'YE', STP: 'ST', SWZ: 'SZ', BRN: 'BN', BOL: 'BO', TZA: 'TZ', VNM: 'VN',
  MDA: 'MD', FRO: 'FO', GNB: 'GW', TCA: 'TC', MNP: 'MP', ATG: 'AG', BIH: 'BA', TTO: 'TT', USA: 'US', XKX: 'XK', CHI: 'JE', PRI: 'PR', GUM: 'GU', ASM: 'AS',
};

const files = new Map(index.map((e) => [e.iso3, read(`data/game/${e.iso3}.json`)]));
const LABELS = [...new Set([...files.values()].flatMap((d) => ['F', 'M'].flatMap((s) => d.causes_of_death[s].flatMap((b) => b.causes.map((c) => c.label)))))].sort();
const r = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const sig = (x) => Number(x.toPrecision(3));

// Compact field name -> provenance key. `est` lists the fields a country's value was gap-filled for.
const EST_KEYS = {
  gdp: 'family_income.gdp_pc_ppp',
  gini: 'family_income.gini',
  quint: 'family_income.quintile_share',
  lfpF: 'work.lfp.F',
  usec: 'education.upper_secondary_enrol',
  lsec: 'education.lower_secondary_completion',
  urban: 'context.urban_share',
  smoke: 'risks.smoking',
  unemp: 'work.unemployment.F',
  sector: 'work.sector_share.agriculture',
  causes: 'causes_of_death',
};

const countries = index.map((e) => {
  const d = files.get(e.iso3);
  const iso2 = ISO2_FIX[e.iso3] ?? iso2ByName.get(e.name.toLowerCase());
  const nameTh = iso2 ? thNames.of(iso2) : null;
  const sex = (s) => ({
    e0: r(d.survival[s].e0_wpp, 1),
    qx: d.survival[s].qx.map(sig),
    causes: d.causes_of_death[s].map((b) => {
      const row = LABELS.map(() => 0);
      for (const c of b.causes) row[LABELS.indexOf(c.label)] = Math.round(c.share * 1000);
      return row;
    }),
  });
  return {
    iso3: e.iso3,
    name: e.name,
    nameTh: nameTh && nameTh !== iso2 ? nameTh : e.name,
    region: e.game_region,
    scene: e.scene_region,
    w: e.birth_weight,
    births: d.birth.births,
    gdp: Math.round(d.family_income.gdp_pc_ppp),
    gini: r(d.family_income.gini, 3),
    lfpF: r(d.work.lfp.F, 3),
    tfr: r(d.family.tfr, 2),
    urban: r(d.context.urban_share, 3),
    usec: r(d.education.upper_secondary_enrol, 3),
    lsec: r(d.education.lower_secondary_completion, 3),
    quint: d.family_income.quintile_share.map((x) => r(x, 4)),
    srb: r(d.birth.sex_ratio_at_birth, 3),
    smoke: r(d.risks.smoking, 3),
    unemp: { F: r(d.work.unemployment.F, 4), M: r(d.work.unemployment.M, 4) },
    sector: [r(d.work.sector_share.agriculture, 3), r(d.work.sector_share.industry, 3), r(d.work.sector_share.services, 3)],
    est: Object.entries(EST_KEYS).filter(([, key]) => d.provenance[key]?.estimated).map(([short]) => short),
    year: d.year,
    F: sex('F'),
    M: sex('M'),
  };
});

const first = read(`data/game/${index[0].iso3}.json`);
const out = {
  ageStart: first.survival.F.age_start,
  ageSpan: first.survival.F.age_span,
  bands: first.causes_of_death.F.map((b) => b.age_band),
  labels: LABELS,
  countries,
};
writeFileSync(new URL('src/data/world.json', root), JSON.stringify(out));
const missing = countries.filter((c) => c.nameTh === c.name).map((c) => `${c.iso3} ${c.name}`);
console.log(`${countries.length} countries, ${LABELS.length} causes; no Thai name: ${missing.join(', ') || 'none'}`);

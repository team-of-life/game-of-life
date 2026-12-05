import { describe, expect, it } from 'vitest';
import { boyShare, incomeOfFifth, isEstimated, real, WORLD } from '../src/sim/realdata';

describe('team data: income by fifth', () => {
  it('gives every country five income shares that sum to about one', () => {
    for (const c of WORLD.countries) {
      expect(c.quint).toHaveLength(5);
      const sum = c.quint.reduce((a, b) => a + b, 0);
      expect(sum).toBeGreaterThan(0.98);
      expect(sum).toBeLessThan(1.02);
    }
  });

  it('rises with wealth in every country', () => {
    for (const c of WORLD.countries) {
      expect(incomeOfFifth(c.iso3, 5)).toBeGreaterThan(incomeOfFifth(c.iso3, 1));
    }
  });

  it('averages back to GDP per person, with the middle fifth below it', () => {
    const tha = real('THA');
    const all = ([1, 2, 3, 4, 5] as const).map((w) => incomeOfFifth('THA', w));
    expect(all[2]).toBeLessThan(tha.gdp);
    expect(Math.abs(all.reduce((a, b) => a + b, 0) / 5 - tha.gdp)).toBeLessThan(tha.gdp * 0.02);
  });
});

describe('team data: birth sex and provenance', () => {
  it('draws boys at each country\'s sex ratio at birth', () => {
    for (const c of WORLD.countries) {
      expect(boyShare(c.iso3)).toBeGreaterThan(0.49);
      expect(boyShare(c.iso3)).toBeLessThan(0.54);
    }
  });

  it('marks gap-filled fields as estimated, matching the coverage report', () => {
    // data/profile/coverage.md: quintile shares are modelled from the Gini for 59 countries.
    expect(WORLD.countries.filter((c) => c.est.includes('quint')).length).toBe(59);
    expect(isEstimated('THA', 'quint')).toBe(false);
  });

  it('carries smoking, unemployment and sector shares for every country', () => {
    for (const c of WORLD.countries) {
      expect(c.smoke).toBeGreaterThanOrEqual(0);
      expect(c.smoke).toBeLessThan(1);
      expect(c.unemp.F).toBeGreaterThanOrEqual(0);
      const sectors = c.sector.reduce((a, b) => a + b, 0);
      // Gap-filled countries take each sector from a separate median, so their shares need not sum to one.
      const slack = c.est.includes('sector') ? 0.06 : 0.02;
      expect(Math.abs(sectors - 1)).toBeLessThan(slack);
    }
  });
});

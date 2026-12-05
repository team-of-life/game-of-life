import { describe, expect, it } from 'vitest';
import { POLICIES, playOut } from '../src/lifesim/batch';
import { baseIncome, Session } from '../src/lifesim/engine';
import { renderView } from '../src/lifesim/render';
import { COUNTRIES } from '../src/sim/countries';
import { real } from '../src/sim/realdata';

describe('decision simulation on the team data', () => {
  it('plays lives to the end for every kind of automatic player', () => {
    for (const name of Object.keys(POLICIES)) {
      for (let i = 0; i < 25; i++) {
        const s = playOut(`TEST-${name}-${i}`, POLICIES[name]);
        expect(s.deathAge).toBeGreaterThanOrEqual(0);
        expect(s.deathAge).toBeLessThanOrEqual(110);
        expect(s.decisions.length).toBeLessThanOrEqual(20);
      }
    }
  });

  it('is the same life for the same seed', () => {
    expect(playOut('SAME', POLICIES.balanced)).toEqual(playOut('SAME', POLICIES.balanced));
  });

  it('draws births from far more than the eight hand-written countries', () => {
    const seen = new Set(Array.from({ length: 300 }, (_, i) => playOut(`SPREAD-${i}`, POLICIES.random).country));
    expect(seen.size).toBeGreaterThan(30);
  });

  it('scales money by each country\'s GDP per person', () => {
    for (const c of COUNTRIES) expect(baseIncome(c)).toBe(real(c.iso3).gdp);
  });

  it('shows money as an amount on the first screen', () => {
    const session = new Session('SCREEN', { typical: false });
    expect(renderView(session.view!).join('\n')).toMatch(/Money\s+\$[\d,]+ (saved|owed)/);
  });
});

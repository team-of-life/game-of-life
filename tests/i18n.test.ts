import { afterEach, describe, expect, it } from 'vitest';
import { choose, COUNTRIES, createLife, describeBirth, ending, getLang, isOver, keep, setLang, viewStage, type Lang, type Life } from '../src/sim';
import { hasThai } from '../src/sim/th-nouns';

const seeds = (n: number) => Array.from({ length: n }, (_, i) => `SEED-${i}`);

interface Played {
  path: string[];
  deathAge: number;
  texts: string[];
  names: string[];
}

/** Plays a whole life in one language, picking the k-th open choice, and collects every player-facing string. */
function play(seed: string, lang: Lang, pickIndex: number, keepIndex: number): Played {
  setLang(lang);
  let life: Life = createLife(seed);
  const path: string[] = [];
  const texts: string[] = [describeBirth(life)];
  const names = new Set<string>([life.given, life.family, ...life.cast.map((p) => p.name)].flatMap((n) => n.split(' ')));
  while (!isOver(life)) {
    const v = viewStage(life)!;
    texts.push(v.stage.title, v.scene.title, v.scene.text, ...v.interlude, v.event?.text ?? '');
    for (const c of v.scene.choices) {
      path.push(`${v.scene.id}:${c.id}:${c.locked}`);
      texts.push(c.label, c.reason ?? '', c.why?.what ?? '');
    }
    const open = v.scene.choices.filter((c) => !c.locked);
    const r = choose(life, open[pickIndex % open.length].id);
    texts.push(r.outcome, ...r.offered.map((m) => m.text));
    const kept = r.offered[keepIndex % r.offered.length];
    path.push(`${v.event?.kind ?? '-'}:${r.offered.map((m) => m.id).join(',')}:${kept.id}`);
    life = keep(r.life, kept.id);
  }
  const e = ending(life);
  texts.push(e.shape, ...e.lines, ...e.kept.map((m) => m.text), ...e.rememberedBy);
  for (const s of e.sameSecond) {
    texts.push(s.country, s.line);
    s.name.split(' ').forEach((n) => names.add(n));
  }
  path.push(`death:${e.age}`, ...e.sameSecond.map((s) => s.name));
  return { path, deathAge: life.deathAge, texts, names: [...names] };
}

afterEach(() => setLang('en'));

describe('language', () => {
  it('defaults to English', () => {
    expect(getLang()).toBe('en');
  });

  it('never changes what is drawn: same scenes, choices, locks, events, memories and death age', () => {
    for (const s of seeds(150)) {
      for (const p of [0, 1, 2]) {
        const en = play(s, 'en', p, p + 1);
        const th = play(s, 'th', p, p + 1);
        expect(th.path).toEqual(en.path);
        expect(th.deathAge).toBe(en.deathAge);
      }
    }
  });

  it('Thai leaves no English behind except person names', () => {
    const leaks = new Map<string, string>();
    for (const s of seeds(200)) {
      for (const p of [0, 1, 2]) {
        const { texts, names } = play(s, 'th', p, s.length + p);
        for (const t of texts) {
          let stripped = t;
          for (const n of names) stripped = stripped.split(n).join(' ');
          const m = stripped.match(/[A-Za-z]{4,}/);
          if (m && !leaks.has(m[0])) leaks.set(m[0], t);
        }
      }
    }
    expect([...leaks.entries()]).toEqual([]);
  });

  it('every data noun that can be shown has a Thai entry', () => {
    const missing: string[] = [];
    for (const c of COUNTRIES) {
      const t = c.texture;
      const all = [
        c.name,
        c.society.commonIllness,
        ...c.society.languages,
        ...c.society.religions,
        ...c.economy.livelihoods.city,
        ...c.economy.livelihoods.countryside,
        ...t.foods,
        ...t.festivals,
        ...t.sounds,
        ...t.weather,
        ...Object.values(t.homes).flatMap((h) => Object.values(h)),
      ];
      // c.name is the getter's English value here because the language is 'en'.
      missing.push(...all.filter((x) => !hasThai(x)));
    }
    expect(missing).toEqual([]);
  });

  it('statistics and country names follow the language', () => {
    const india = COUNTRIES.find((c) => c.id === 'india')!;
    expect(india.name).toBe('India');
    expect(india.society.womenInPaidWork.what).toBe('of women are in the labour force');
    setLang('th');
    expect(india.name).toBe('อินเดีย');
    expect(india.society.womenInPaidWork.what).not.toMatch(/[A-Za-z]/);
    const before = india.society.womenInPaidWork.value;
    setLang('en');
    expect(india.society.womenInPaidWork.value).toBe(before);
  });
});

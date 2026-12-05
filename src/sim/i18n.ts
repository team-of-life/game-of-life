export type Lang = 'en' | 'th';

let current: Lang = 'en';

export function setLang(lang: Lang): void {
  current = lang;
}

export function getLang(): Lang {
  return current;
}

/** Picks the string for the current language. Both are always built, so no RNG draw can depend on the language. */
export function tx(en: string, th: string): string {
  return current === 'th' ? th : en;
}

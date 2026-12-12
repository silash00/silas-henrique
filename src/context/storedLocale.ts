import type { Locale } from './locale';

const STORAGE_KEY = 'locale';

// Storage can throw (blocked cookies, some webviews); the site must still load
export function readStoredLocale(): Locale | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'pt-BR' || stored === 'en-US') return stored;
  } catch {
    // no saved choice
  }
  return null;
}

export function storeLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // the choice still applies for this visit
  }
}

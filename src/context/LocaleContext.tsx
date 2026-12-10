import { useEffect, useState } from 'react';
import { LocaleContext, type Locale } from './locale';
import { messages, resolveLocaleFromNavigator } from '../i18n';

const STORAGE_KEY = 'locale';

// Storage can throw (blocked cookies, some webviews); the site must still load
function readStoredLocale(): Locale | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'pt-BR' || stored === 'en-US') return stored;
  } catch {
    // fall through to the browser language
  }
  return null;
}

function syncDocumentMeta(locale: Locale) {
  document.documentElement.lang = locale;
  document.title = messages[locale]['seo.title'];
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', messages[locale]['seo.description']);
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    return readStoredLocale() ?? resolveLocaleFromNavigator();
  });

  useEffect(() => {
    syncDocumentMeta(locale);
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // the choice still applies for this visit
    }
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

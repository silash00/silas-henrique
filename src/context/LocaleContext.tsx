import { useEffect, useState } from 'react';
import { LocaleContext, type Locale } from './locale';
import { localeFromPath, messages, pathForLocale, SITE_URL } from '../i18n';
import { storeLocale } from './storedLocale';

function syncDocumentMeta(locale: Locale) {
  document.documentElement.lang = locale;
  document.title = messages[locale]['seo.title'];
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', messages[locale]['seo.description']);
  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute('href', `${SITE_URL}${pathForLocale(locale)}`);
}

type LocaleProviderProps = {
  /** Comes from the URL, so the prerendered HTML and the client agree. */
  initialLocale: Locale;
  children: React.ReactNode;
};

export function LocaleProvider({
  initialLocale,
  children,
}: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    syncDocumentMeta(locale);
  }, [locale]);

  // Back/forward between `/` and `/en/` switches the language in place
  useEffect(() => {
    const onPopState = () =>
      setLocaleState(localeFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const setLocale = (next: Locale) => {
    storeLocale(next);
    if (next === locale) return;
    setLocaleState(next);
    window.history.pushState(
      null,
      '',
      `${pathForLocale(next)}${window.location.hash}`
    );
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

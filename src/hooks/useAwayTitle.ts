import { useEffect } from 'react';
import { useLocale } from '../context/useLocale';
import { messages } from '../i18n';

/** How long the "welcome back" title stays before the real one returns. */
const BACK_DURATION_MS = 2000;

/**
 * Swaps the tab title while the page is in the background, then greets
 * the visitor briefly on return before restoring the regular title.
 */
export function useAwayTitle() {
  const { locale } = useLocale();

  useEffect(() => {
    const copy = messages[locale];
    let timer = 0;

    const onVisibilityChange = () => {
      window.clearTimeout(timer);
      if (document.hidden) {
        document.title = copy['tab.away'];
        return;
      }
      document.title = copy['tab.back'];
      timer = window.setTimeout(() => {
        document.title = copy['seo.title'];
      }, BACK_DURATION_MS);
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [locale]);
}

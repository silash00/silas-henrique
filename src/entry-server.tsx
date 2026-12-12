/* eslint-disable react-refresh/only-export-components -- build-time entry, never hot-reloaded */
/**
 * Build-time entry: renders each language to static HTML so search engines
 * and AI crawlers that don't run JavaScript still read the whole page.
 * Used only by scripts/prerender.mjs, never shipped to the browser.
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import type { Locale } from './context/locale';

export { LOCALES, messages, pathForLocale, SITE_URL } from './i18n';

export function render(locale: Locale): string {
  return renderToString(
    <StrictMode>
      <App initialLocale={locale} />
    </StrictMode>
  );
}

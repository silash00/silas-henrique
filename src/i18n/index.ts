import type { Locale } from '../context/locale';
import { enUS } from './en-US';
import { ptBR, type Messages } from './pt-BR';

export type { Messages };
export type MessageKey = keyof Messages;

export const messages: Record<Locale, Messages> = {
  'pt-BR': ptBR,
  'en-US': enUS,
};

export const LOCALES: readonly Locale[] = ['pt-BR', 'en-US'];

export const SITE_URL = 'https://silashenrique.dev';

/**
 * Each language lives at its own address so search engines index both:
 * Portuguese at `/`, English at `/en/`.
 */
export function pathForLocale(locale: Locale): string {
  return locale === 'en-US' ? '/en/' : '/';
}

export function localeFromPath(pathname: string): Locale {
  return /^\/en(\/|$)/.test(pathname) ? 'en-US' : 'pt-BR';
}

export function resolveLocaleFromNavigator(
  language = typeof navigator !== 'undefined' ? navigator.language : 'pt-BR'
): Locale {
  return language.toLowerCase().startsWith('en') ? 'en-US' : 'pt-BR';
}

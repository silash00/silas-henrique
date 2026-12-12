import { useState, useSyncExternalStore } from 'react';
import { LuX } from 'react-icons/lu';
import { useLocale } from '../context/useLocale';
import { readStoredLocale, storeLocale } from '../context/storedLocale';
import { messages, resolveLocaleFromNavigator } from '../i18n';

// The preference only changes through this page's own controls, which
// re-render it anyway; there is nothing external to listen to
const subscribe = () => () => {};

/**
 * Offers the other language when the visitor's last choice (or, without
 * one, their browser language) differs from the page they landed on.
 * The address decides the language, so nothing switches by itself: search
 * engines index `/` in Portuguese and `/en/` in English, and the visitor
 * stays one tap away from their own language.
 */
export default function LocaleSuggestion() {
  const { locale, setLocale } = useLocale();
  // Null while prerendering and hydrating: the static HTML can't know the visitor
  const preferred = useSyncExternalStore(
    subscribe,
    () => readStoredLocale() ?? resolveLocaleFromNavigator(),
    () => null
  );
  const [dismissed, setDismissed] = useState(false);

  const suggested = preferred !== locale ? preferred : null;
  if (!suggested || dismissed) return null;
  const copy = messages[suggested];

  const dismiss = () => {
    storeLocale(locale);
    setDismissed(true);
  };

  return (
    <div
      role="region"
      aria-label={copy['locale.suggest.text']}
      lang={suggested}
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-line bg-surface py-2.5 pr-2 pl-4 text-sm text-ink shadow-[0_12px_40px_-12px_rgb(0_0_0/0.6)] motion-safe:animate-[locale-suggest-in_0.5s_cubic-bezier(0.16,1,0.3,1)]"
    >
      <p className="flex-1 text-ink-soft">{copy['locale.suggest.text']}</p>
      <button
        type="button"
        onClick={() => setLocale(suggested)}
        className="shrink-0 rounded-full bg-accent px-3.5 py-1.5 font-medium text-accent-fg transition-transform hover:-translate-y-0.5"
      >
        {copy['locale.suggest.accept']}
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label={copy['locale.suggest.close']}
        className="shrink-0 rounded-full p-1.5 text-ink-soft transition-colors hover:text-ink"
      >
        <LuX aria-hidden className="size-5" />
      </button>
    </div>
  );
}

import { useLocale } from '../context/useLocale';
import { useT } from '../i18n/useT';
import { pathForLocale } from '../i18n';
import type { Locale } from '../context/locale';

const OPTIONS: readonly { code: Locale; label: string; name: string }[] = [
  { code: 'pt-BR', label: 'PT', name: 'Português' },
  { code: 'en-US', label: 'EN', name: 'English' },
];

export default function LocaleToggle() {
  const { locale, setLocale } = useLocale();
  const t = useT();

  return (
    <nav
      aria-label={t('locale.toggle')}
      className="inline-flex items-center rounded-full p-0.5 text-sm"
    >
      {OPTIONS.map(({ code, label, name }) => {
        const active = locale === code;
        return (
          // Real links so crawlers find each language's address; a plain
          // click swaps the copy in place without reloading the page
          <a
            key={code}
            href={pathForLocale(code)}
            hrefLang={code}
            lang={code}
            aria-current={active ? 'page' : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              setLocale(code);
            }}
            className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
              active ? 'bg-surface text-ink' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {/* Name stays "PT Português": contains the visible label (WCAG 2.5.3) */}
            {label}
            <span className="sr-only"> {name}</span>
          </a>
        );
      })}
    </nav>
  );
}

import { useLocale } from '../context/useLocale';
import { useT } from '../i18n/useT';
import type { Locale } from '../context/locale';

const OPTIONS: readonly { code: Locale; label: string; name: string }[] = [
  { code: 'pt-BR', label: 'PT', name: 'Português' },
  { code: 'en-US', label: 'EN', name: 'English' },
];

export default function LocaleToggle() {
  const { locale, setLocale } = useLocale();
  const t = useT();

  return (
    <div
      role="group"
      aria-label={t('locale.toggle')}
      className="inline-flex items-center rounded-full p-0.5 text-sm"
    >
      {OPTIONS.map(({ code, label, name }) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            onClick={() => setLocale(code)}
            aria-pressed={active}
            className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
              active ? 'bg-surface text-ink' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {/* Name stays "PT Português": contains the visible label (WCAG 2.5.3) */}
            {label}
            <span className="sr-only"> {name}</span>
          </button>
        );
      })}
    </div>
  );
}

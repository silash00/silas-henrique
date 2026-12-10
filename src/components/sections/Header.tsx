import { FaWhatsapp } from 'react-icons/fa6';
import Container from '../Container';
import LocaleToggle from '../LocaleToggle';
import { SERVICES } from '../../data/services';
import { WORKS } from '../../data/works';
import { useScramble } from '../../hooks/useScramble';
import { useT } from '../../i18n/useT';
import { useWhatsAppLink } from '../../hooks/useWhatsAppLink';
import type { MessageKey } from '../../i18n';

const NAV: readonly { href: string; key: MessageKey; count?: number }[] = [
  { href: '#servicos', key: 'nav.services', count: SERVICES.length },
  { href: '#projetos', key: 'nav.works', count: WORKS.length },
  { href: '#sobre', key: 'nav.about' },
  { href: '#processo', key: 'nav.process' },
  { href: '#contato', key: 'nav.contact' },
];

export default function Header() {
  const t = useT();
  const whatsapp = useWhatsAppLink();
  const scramble = useScramble();

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        {t('skip')}
      </a>
      <Container className="flex h-16 items-center gap-6">
        <a
          href="#top"
          className="text-[1.05rem] font-bold tracking-tight text-ink"
        >
          Silas Henrique
        </a>

        <nav aria-label={t('nav.label')} className="ml-auto hidden md:block">
          <ul className="flex items-center gap-7 text-[0.95rem] text-ink-soft">
            {NAV.map(({ href, key, count }) => {
              const label = t(key);
              return (
                <li key={href}>
                  <a
                    href={href}
                    aria-label={count ? `${label} (${count})` : label}
                    onMouseEnter={(e) =>
                      scramble(e.currentTarget.querySelector('[data-text]'))
                    }
                    className="inline-flex items-start transition-colors hover:text-ink"
                  >
                    <span key={label} data-text={label} aria-hidden>
                      {label}
                    </span>
                    {count ? (
                      <sup
                        aria-hidden
                        className="mt-0.5 ml-0.5 text-[0.65rem] font-medium tabular-nums text-accent-text"
                      >
                        {count}
                      </sup>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <LocaleToggle />
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 hidden items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent hover:text-accent-fg sm:inline-flex"
          >
            <FaWhatsapp aria-hidden className="size-4" />
            {t('nav.cta')}
          </a>
        </div>
      </Container>
    </header>
  );
}

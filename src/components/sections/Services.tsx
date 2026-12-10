import Container from '../Container';
import { useT } from '../../i18n/useT';
import { SERVICES } from '../../data/services';

export default function Services() {
  const t = useT();

  return (
    <section
      id="servicos"
      aria-labelledby="services-title"
      className="border-t border-dashed border-line py-20 md:py-28"
    >
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h2
            id="services-title"
            className="display text-[clamp(2.25rem,4.4vw,3.5rem)]"
          >
            {t('services.title')}
          </h2>
          <p className="mt-5 max-w-[36ch] text-lg leading-relaxed text-ink-soft">
            {t('services.intro')}
          </p>
        </div>

        <ul className="lg:col-span-8">
          {SERVICES.map((service) => (
            <li
              key={service.id}
              className="grid gap-3 border-t border-dashed border-line py-8 first:border-t-0 first:pt-0 md:grid-cols-[1fr_1.1fr] md:gap-10 lg:first:pt-2"
            >
              <h3 className="text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-tight tracking-tight">
                {t(service.titleKey)}
              </h3>
              <div>
                <p className="text-base leading-relaxed text-ink-soft md:text-lg md:leading-relaxed">
                  {t(service.bodyKey)}
                </p>
                <p className="mt-4 text-sm text-ink-soft">
                  {t('services.examples')}:{' '}
                  {service.examples.map((example, i) => (
                    <span key={example.href}>
                      {i > 0 && ', '}
                      <a
                        href={example.href}
                        className="font-medium text-ink underline decoration-ink-soft underline-offset-4 transition-colors hover:decoration-accent"
                      >
                        {'labelKey' in example
                          ? t(example.labelKey)
                          : example.label}
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

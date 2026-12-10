import { useRef } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import Container from '../Container';
import { pitch } from '../../data/pitch';
import { useT } from '../../i18n/useT';
import { useWhatsAppLink } from '../../hooks/useWhatsAppLink';
import { useLocale } from '../../context/useLocale';
import { gsap, MOTION_OK, SplitText, useGSAP } from '../../lib/gsap';

const linkClass =
  'font-medium underline decoration-slab-fg/70 underline-offset-4 transition-colors hover:decoration-slab-fg';

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const t = useT();
  const whatsapp = useWhatsAppLink();
  const { locale } = useLocale();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        // The slab grows from an inset arch to the full viewport width
        gsap.fromTo(
          '[data-slab]',
          // Starts as an arch (elliptical top corners) and flattens out
          {
            clipPath:
              'inset(0% 4% 0% 4% round 50% 50% 0% 0% / 160px 160px 0px 0px)',
          },
          {
            clipPath:
              'inset(0% 0% 0% 0% round 50% 50% 0% 0% / 0px 0px 0px 0px)',
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top bottom',
              end: 'top 25%',
              scrub: 0.6,
            },
          }
        );

        SplitText.create('[data-contact-title]', {
          type: 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              stagger: 0.1,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: '[data-contact-title]',
                start: 'top 80%',
                toggleActions: 'play none none reverse',
              },
            }),
        });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [locale], revertOnUpdate: true }
  );

  return (
    <section ref={root} id="contato" aria-labelledby="contact-title">
      <div
        data-slab
        className="bg-slab pt-24 pb-20 text-slab-fg md:pt-36 md:pb-28"
      >
        <Container>
          <h2
            key={locale}
            id="contact-title"
            data-contact-title
            className="display max-w-[12ch] text-[clamp(3rem,8.5vw,8rem)] text-slab-title"
          >
            {t('contact.title')}
          </h2>

          <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="max-w-[44ch] text-lg leading-relaxed text-slab-fg md:text-xl md:leading-relaxed">
                {t('contact.intro')}
              </p>
              {/* The real face behind the avatar: who actually replies */}
              <div className="mt-8 flex items-center gap-4">
                <img
                  src="/images/silas-240.jpg"
                  alt=""
                  width={240}
                  height={240}
                  loading="lazy"
                  decoding="async"
                  className="size-14 rounded-full object-cover ring-2 ring-slab-fg/40"
                />
                <p className="text-base text-slab-fg">
                  {t('contact.whoReplies')}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-6 lg:items-end">
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-3 rounded-full bg-slab-fg px-7 py-4 text-lg font-medium text-slab transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <FaWhatsapp aria-hidden className="size-6" />
                {t('contact.whatsapp')}
              </a>
              <p className="text-base text-slab-fg lg:text-right">
                {t('contact.emailLabel')}{' '}
                <a href={`mailto:${pitch.email}`} className={linkClass}>
                  {pitch.email}
                </a>
              </p>
            </div>
          </div>

          <p className="mt-16 border-t border-dashed border-slab-fg/35 pt-6 text-base text-slab-fg md:mt-24">
            {t('contact.elsewhere')}{' '}
            <a
              href={pitch.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              LinkedIn
            </a>{' '}
            {t('contact.and')}{' '}
            <a
              href={pitch.github}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              GitHub
            </a>
            .
          </p>
        </Container>
      </div>
    </section>
  );
}

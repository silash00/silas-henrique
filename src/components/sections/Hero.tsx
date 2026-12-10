import { useRef } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import Container from '../Container';
import LocalClock from '../LocalClock';
import ParticlePortrait from '../ParticlePortrait';
import { pitch } from '../../data/pitch';
import { useT } from '../../i18n/useT';
import { useLocale } from '../../context/useLocale';
import {
  gsap,
  MOTION_OK,
  ScrollTrigger,
  SplitText,
  useGSAP,
} from '../../lib/gsap';

const PHOTO = '/images/silas-480.jpg';
const PORTRAIT_SOURCE = '/images/silas-800.jpg';

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const t = useT();
  const { locale } = useLocale();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        SplitText.create('[data-hero-title]', {
          type: 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.15,
              stagger: 0.09,
              ease: 'expo.out',
              delay: 0.1,
            }),
        });

        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .from(
            '[data-hero-fade]',
            { y: 18, autoAlpha: 0, duration: 1, stagger: 0.08 },
            0.45
          )
          .from(
            '[data-hero-rule]',
            { scaleX: 0, duration: 1.4, ease: 'expo.inOut' },
            0
          )
          .to(
            '[data-hero-status]',
            {
              duration: 1.1,
              scrambleText: {
                text: '{original}',
                chars: 'lowerCase',
                speed: 0.5,
                revealDelay: 0.25,
              },
            },
            0.6
          );
      });

      return () => mm.revert();
    },
    // Re-run on locale change so the headline is re-split with the new copy
    { scope: root, dependencies: [locale], revertOnUpdate: true }
  );

  // Layout shifts after the photo/fonts settle should refresh scroll positions
  useGSAP(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => window.clearTimeout(id);
  });

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative overflow-hidden"
    >
      <Container className="flex min-h-[calc(100svh-4rem)] flex-col py-8 md:py-10">
        {/* Status strip */}
        <div className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-5 text-sm text-ink-soft">
          <div data-hero-fade className="flex items-center gap-3">
            <img
              src={PHOTO}
              alt={t('hero.photoAlt')}
              width={480}
              height={480}
              className="size-10 rounded-xl object-cover"
            />
            <p className="inline-flex items-center gap-2 font-medium">
              <span aria-hidden className="relative inline-flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-signal opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-signal" />
              </span>
              <span key={t('hero.status')} data-hero-status>
                {t('hero.status')}
              </span>
            </p>
          </div>
          <p data-hero-fade className="inline-flex items-center gap-2">
            {t('hero.location')}
            <LocalClock className="font-medium text-ink" />
          </p>
          <span
            data-hero-rule
            aria-hidden
            className="rule-dashed absolute right-0 bottom-0 left-0 h-px origin-left"
          />
        </div>

        <div className="grid flex-1 items-center gap-10 pt-10 md:pt-14 lg:grid-cols-12 lg:gap-8 lg:pt-6">
          <div className="lg:col-span-7">
            <h1
              id="hero-title"
              data-hero-title
              className="display max-w-[14ch] text-[clamp(2.9rem,6.4vw,6.25rem)] text-ink"
            >
              {t('hero.title')}
            </h1>

            <p
              data-hero-fade
              className="mt-8 max-w-[52ch] text-lg leading-relaxed text-ink-soft md:text-xl md:leading-relaxed"
            >
              {t('hero.intro')}
            </p>

            <div
              data-hero-fade
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4"
            >
              <a
                href={pitch.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3.5 text-base font-medium text-accent-fg transition-[transform,background-color] hover:-translate-y-0.5 active:translate-y-0"
              >
                <FaWhatsapp aria-hidden className="size-5" />
                {t('hero.cta.primary')}
              </a>
              <a
                href="#projetos"
                className="text-base font-medium text-ink underline decoration-line decoration-2 underline-offset-[6px] transition-colors hover:decoration-accent"
              >
                {t('hero.cta.secondary')}
              </a>
            </div>
          </div>

          <figure className="mx-auto w-full max-w-[22rem] sm:max-w-md lg:col-span-5 lg:max-w-none">
            <div className="aspect-square">
              <ParticlePortrait
                src={PORTRAIT_SOURCE}
                label={t('hero.portraitLabel')}
              />
            </div>
            <figcaption
              data-hero-fade
              className="mt-3 flex items-center gap-3 text-xs text-ink-soft"
            >
              <span aria-hidden className="rule-dashed h-px w-8" />
              <span className="[@media(hover:none)]:hidden">
                {t('hero.portraitHint')}
              </span>
              <span className="[@media(hover:hover)]:hidden">
                {t('hero.portraitHintTouch')}
              </span>
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}

import { useRef } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import Container from '../Container';
import Avatar3D from '../Avatar3D';
import { useT } from '../../i18n/useT';
import { useWhatsAppLink } from '../../hooks/useWhatsAppLink';
import { useLocale } from '../../context/useLocale';
import {
  gsap,
  MOTION_OK,
  ScrollTrigger,
  SplitText,
  useGSAP,
} from '../../lib/gsap';

const AVATAR = '/images/avatar-3d.webp';
const AVATAR_DEPTH = '/images/avatar-3d-depth.webp';

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const t = useT();
  const whatsapp = useWhatsAppLink();
  const { locale } = useLocale();

  // Headline split re-runs on locale change so the new copy is re-split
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
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [locale], revertOnUpdate: true }
  );

  // Entrance runs once. The intro and avatar (LCP candidates) only rise and
  // never start invisible, so they count as painted right away; the CTA row
  // and caption fade in.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from('[data-hero-rise]', {
          y: 18,
          duration: 1,
          stagger: 0.08,
          ease: 'expo.out',
        });
        gsap.from('[data-hero-fade]', {
          y: 18,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.08,
          ease: 'expo.out',
          delay: 0.3,
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  // Fonts, images and copy changes (PT/EN) move everything below the hero;
  // recompute every scroll-driven animation once things settle
  useGSAP(
    () => {
      const id = window.setTimeout(() => ScrollTrigger.refresh(), 600);
      return () => window.clearTimeout(id);
    },
    { dependencies: [locale] }
  );

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative overflow-hidden"
    >
      <Container className="flex min-h-[calc(100svh-4rem)] flex-col py-14 md:py-20">
        <div className="grid flex-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <h1
              // SplitText rewrites this node; a new key per locale lets React own fresh text
              key={locale}
              id="hero-title"
              data-hero-title
              className="display max-w-[14ch] text-[clamp(2.9rem,6.4vw,6.25rem)] text-ink"
            >
              {t('hero.title')}
            </h1>

            <p
              data-hero-rise
              className="mt-8 max-w-[52ch] text-lg leading-relaxed text-ink-soft md:text-xl md:leading-relaxed"
            >
              {t('hero.intro')}
            </p>

            <div
              data-hero-fade
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4"
            >
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3.5 text-base font-medium text-accent-fg transition-[transform,background-color] hover:-translate-y-0.5 active:translate-y-0"
              >
                <FaWhatsapp aria-hidden className="size-5" />
                {t('hero.cta.primary')}
              </a>
              <a
                href="#projetos"
                className="text-base font-medium text-ink underline decoration-ink-soft decoration-2 underline-offset-[6px] transition-colors hover:decoration-accent"
              >
                {t('hero.cta.secondary')}
              </a>
            </div>
          </div>

          <figure className="mx-auto w-full max-w-[22rem] sm:max-w-md lg:col-span-5 lg:max-w-none">
            <div data-hero-rise className="aspect-[4/5]">
              <Avatar3D
                src={AVATAR}
                depthSrc={AVATAR_DEPTH}
                label={t('hero.portraitLabel')}
              />
            </div>
            <figcaption
              data-hero-fade
              className="mt-3 flex items-center gap-3 text-xs text-ink-soft motion-reduce:hidden"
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

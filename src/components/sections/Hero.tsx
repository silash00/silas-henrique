import { useRef } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import Container from '../Container';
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

const PHOTO = {
  src: '/images/silas-800.jpg',
  srcSet: '/images/silas-480.jpg 480w, /images/silas-800.jpg 800w',
};

const PHOTO_CLIP_HIDDEN = 'inset(100% 0% 0% 0% round 28px)';
const PHOTO_CLIP_SHOWN = 'inset(0% 0% 0% 0% round 28px)';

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

        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        tl.fromTo(
          '[data-hero-photo]',
          { clipPath: PHOTO_CLIP_HIDDEN },
          { clipPath: PHOTO_CLIP_SHOWN, duration: 1.4 },
          0.2
        )
          .from('[data-hero-photo] img', { scale: 1.3, duration: 1.6 }, 0.2)
          .from(
            '[data-hero-fade]',
            { y: 18, autoAlpha: 0, duration: 1, stagger: 0.08 },
            0.55
          );

        // Gentle parallax on the portrait while the hero scrolls away
        gsap.to('[data-hero-photo] img', {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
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
      <Container className="grid min-h-[calc(100svh-4rem)] items-center gap-10 py-14 md:py-20 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-8">
          <div data-hero-fade className="flex items-center gap-4">
            <img
              src={PHOTO.src}
              alt=""
              aria-hidden
              width={800}
              height={800}
              className="size-14 rounded-2xl object-cover lg:hidden"
            />
            <p className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft">
              <span
                aria-hidden
                className="relative inline-flex size-2 rounded-full bg-signal"
              />
              {t('hero.status')}
            </p>
          </div>

          <h1
            id="hero-title"
            data-hero-title
            className="display mt-8 max-w-[14ch] text-[clamp(2.9rem,7.4vw,7rem)] text-ink"
          >
            {t('hero.title')}
          </h1>

          <p
            data-hero-fade
            className="mt-8 max-w-[54ch] text-lg leading-relaxed text-ink-soft md:text-xl md:leading-relaxed"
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

        <div className="hidden lg:col-span-4 lg:block">
          <div
            data-hero-photo
            className="aspect-[4/5] overflow-hidden rounded-[28px] bg-surface"
          >
            <img
              src={PHOTO.src}
              srcSet={PHOTO.srcSet}
              sizes="(min-width: 1280px) 400px, 30vw"
              alt={t('hero.photoAlt')}
              width={800}
              height={800}
              fetchPriority="high"
              className="h-[112%] w-full -translate-y-[6%] object-cover object-[50%_35%]"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

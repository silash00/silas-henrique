import { useRef } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import Container from '../Container';
import { pitch } from '../../data/pitch';
import { useT } from '../../i18n/useT';
import type { MessageKey } from '../../i18n';
import { gsap, MOTION_OK, useGSAP } from '../../lib/gsap';

/** From design to engineering, as listed on the CV and LinkedIn profile. */
const TIMELINE: readonly { year: number; key: MessageKey }[] = [
  { year: 2012, key: 'about.t2012' },
  { year: 2015, key: 'about.t2015' },
  { year: 2018, key: 'about.t2018' },
  { year: 2019, key: 'about.t2019' },
  { year: 2021, key: 'about.t2021' },
  { year: 2025, key: 'about.t2025' },
];

export default function About() {
  const root = useRef<HTMLElement>(null);
  const t = useT();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // The timeline rule fills as the years scroll past
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '[data-about-fill]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-about-timeline]',
              start: 'top 75%',
              end: 'bottom 60%',
              scrub: 0.6,
            },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="sobre"
      aria-labelledby="about-title"
      className="border-t border-dashed border-line py-20 md:py-28"
    >
      <Container className="grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <h2
            id="about-title"
            className="display text-[clamp(2.25rem,4.4vw,3.5rem)]"
          >
            {t('about.title')}
          </h2>
          <p className="mt-8 max-w-[30ch] text-[clamp(1.5rem,2.4vw,2rem)] leading-snug font-medium tracking-tight text-ink">
            {t('about.lead')}
          </p>
          <p className="mt-8 max-w-[52ch] text-base leading-relaxed text-ink-soft md:text-lg md:leading-relaxed">
            {t('about.body1')}
          </p>
          <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-ink-soft md:text-lg md:leading-relaxed">
            {t('about.body2')}
          </p>
          <a
            href={pitch.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-1 text-base font-medium underline decoration-ink-soft underline-offset-4 transition-colors hover:decoration-accent"
          >
            {t('about.linkedin')}
            <LuArrowUpRight aria-hidden className="size-4" />
          </a>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <h3 className="text-sm font-medium text-ink-soft">
            {t('about.timeline')}
          </h3>
          <div data-about-timeline className="relative mt-6">
            <div
              aria-hidden
              className="absolute top-2 bottom-2 left-[5px] w-px bg-line"
            >
              <div data-about-fill className="h-full origin-top bg-accent" />
            </div>
            <ol className="space-y-7">
              {TIMELINE.map(({ year, key }) => (
                <li key={year} className="relative pl-9">
                  <span
                    aria-hidden
                    className="absolute top-[0.45rem] left-0 size-[11px] rounded-full border-2 border-accent bg-paper"
                  />
                  <p className="text-lg font-bold tabular-nums text-accent-text">
                    {year}
                  </p>
                  <p className="mt-1 max-w-[40ch] leading-relaxed text-ink-soft">
                    {t(key)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}

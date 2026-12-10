import { useRef } from 'react';
import Container from '../Container';
import { useT } from '../../i18n/useT';
import type { MessageKey } from '../../i18n';
import { gsap, MOTION_OK, useGSAP } from '../../lib/gsap';

const STEPS: readonly {
  id: string;
  titleKey: MessageKey;
  bodyKey: MessageKey;
}[] = [
  { id: 'talk', titleKey: 'process.talk.title', bodyKey: 'process.talk.body' },
  {
    id: 'proposal',
    titleKey: 'process.proposal.title',
    bodyKey: 'process.proposal.body',
  },
  {
    id: 'build',
    titleKey: 'process.build.title',
    bodyKey: 'process.build.body',
  },
  {
    id: 'launch',
    titleKey: 'process.launch.title',
    bodyKey: 'process.launch.body',
  },
];

const MARKER = 'size-11 rounded-full text-base font-bold';

export default function Process() {
  const root = useRef<HTMLElement>(null);
  const t = useT();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: one horizontal track fills as the steps scroll through view,
      // lighting each marker as the line reaches it.
      mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
        const markers = gsap.utils.toArray<HTMLElement>('[data-marker-on]');
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: '[data-steps]',
            start: 'top 80%',
            end: 'bottom 75%',
            scrub: 0.6,
          },
        });
        tl.fromTo(
          '[data-track-fill]',
          { scaleX: 0 },
          { scaleX: 1, duration: 3 }
        );
        markers.forEach((marker, i) => {
          tl.fromTo(
            marker,
            { autoAlpha: 0, scale: 0.6 },
            { autoAlpha: 1, scale: 1, duration: 0.25 },
            i
          );
        });
      });

      // Mobile: each step lights up as it enters the reading zone.
      mm.add(`${MOTION_OK} and (max-width: 1023.98px)`, () => {
        gsap.utils.toArray<HTMLElement>('[data-step]').forEach((step) => {
          const on = step.querySelector('[data-marker-on]');
          const fill = step.querySelector('[data-connector-fill]');
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: step,
              start: 'top 70%',
              end: 'bottom 70%',
              scrub: 0.6,
            },
          });
          tl.fromTo(on, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
          if (fill) tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, duration: 1 });
        });
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="processo"
      aria-labelledby="process-title"
      className="bg-surface py-20 md:py-28"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
          <h2
            id="process-title"
            className="display text-[clamp(2.25rem,4.4vw,3.5rem)]"
          >
            {t('process.title')}
          </h2>
          <p className="max-w-[40ch] text-lg leading-relaxed text-ink-soft">
            {t('process.intro')}
          </p>
        </div>

        <div data-steps className="relative mt-14 lg:mt-20">
          {/* Desktop track, centred on the markers, from first to last */}
          <div
            aria-hidden
            className="absolute top-[21px] right-[calc(25%-22px)] left-[22px] hidden h-0.5 bg-line lg:block"
          >
            <div data-track-fill className="h-full origin-left bg-accent" />
          </div>

          <ol className="grid lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li
                key={step.id}
                data-step
                className="relative grid grid-cols-[2.75rem_1fr] gap-x-5 pb-10 last:pb-0 lg:block lg:pr-10 lg:pb-0"
              >
                {/* Mobile connector to the next step */}
                {i < STEPS.length - 1 && (
                  <div
                    aria-hidden
                    className="absolute top-12 bottom-1 left-[21px] w-0.5 bg-line lg:hidden"
                  >
                    <div
                      data-connector-fill
                      className="h-full origin-top bg-accent"
                    />
                  </div>
                )}

                <div className="relative size-11">
                  <span
                    aria-hidden
                    className={`${MARKER} absolute inset-0 flex items-center justify-center border-2 border-line bg-surface text-ink-soft`}
                  >
                    {i + 1}
                  </span>
                  <span
                    data-marker-on
                    aria-hidden
                    className={`${MARKER} absolute inset-0 flex items-center justify-center bg-accent text-accent-fg`}
                  >
                    {i + 1}
                  </span>
                </div>

                <div className="lg:mt-8">
                  <h3 className="pt-2 text-xl font-bold tracking-tight lg:pt-0 lg:text-2xl">
                    {t(step.titleKey)}
                  </h3>
                  <p className="mt-2 max-w-[34ch] leading-relaxed text-ink-soft">
                    {t(step.bodyKey)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}

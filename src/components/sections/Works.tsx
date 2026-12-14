import { useRef, useState } from 'react';
import { LuArrowUpRight, LuPlay } from 'react-icons/lu';
import Container from '../Container';
import WorkDetailModal from './WorkDetailModal';
import { WORKS, type WorkItem } from '../../data/works';
import { useT } from '../../i18n/useT';
import { useLocale } from '../../context/useLocale';
import { gsap, MOTION_OK, useGSAP } from '../../lib/gsap';

export default function Works() {
  const root = useRef<HTMLElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [selected, setSelected] = useState<WorkItem | null>(null);
  const t = useT();
  const { locale } = useLocale();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Each screenshot opens up from an inset frame as it scrolls into view
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>('[data-work-media]').forEach((el) => {
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 40%',
              scrub: 0.8,
            },
          });
          tl.fromTo(
            el,
            { clipPath: 'inset(9% 7% 9% 7% round 36px)' },
            { clipPath: 'inset(0% 0% 0% 0% round 20px)' }
          ).fromTo(el.querySelector('img'), { scale: 1.22 }, { scale: 1 }, 0);
        });

        // Project labels decode as each project arrives
        gsap.utils.toArray<HTMLElement>('[data-work-kind]').forEach((el) => {
          gsap.to(el, {
            duration: 1,
            scrambleText: {
              text: '{original}',
              chars: 'lowerCase',
              speed: 0.6,
              revealDelay: 0.2,
            },
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          });
        });
      });

      return () => mm.revert();
    },
    // Re-run on locale change so labels decode the new copy
    { scope: root, dependencies: [locale], revertOnUpdate: true }
  );

  const open = (work: WorkItem) => {
    openerRef.current = document.activeElement as HTMLElement;
    setSelected(work);
  };

  return (
    <section
      ref={root}
      id="projetos"
      aria-labelledby="works-title"
      className="border-t border-dashed border-line py-20 md:py-28"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
          <h2
            id="works-title"
            className="display text-[clamp(2.25rem,4.4vw,3.5rem)]"
          >
            {t('works.title')}
          </h2>
          <p className="max-w-[40ch] text-lg leading-relaxed text-ink-soft">
            {t('works.intro')}
          </p>
        </div>

        <ul className="mt-14 md:mt-20">
          {WORKS.map((work) => {
            const name = t(work.nameKey);
            return (
              <li
                key={work.id}
                id={`projeto-${work.id}`}
                className="grid gap-8 border-t border-dashed border-line py-12 first:border-t-0 first:pt-0 last:pb-0 md:py-16 lg:grid-cols-12 lg:gap-12"
              >
                <button
                  type="button"
                  onClick={() => open(work)}
                  aria-label={`${t('works.modal.open')}: ${name}`}
                  className="group relative block w-full text-left lg:col-span-8"
                >
                  <div
                    data-work-media
                    className="aspect-[16/10] overflow-hidden rounded-[20px] bg-surface"
                  >
                    <img
                      src={work.media.thumb}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={704}
                      height={440}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  {work.media.video && (
                    <span
                      aria-hidden
                      className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-paper/90 px-4 py-2 text-sm font-medium text-ink opacity-0 shadow-sm backdrop-blur transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                    >
                      <LuPlay className="size-3.5" />
                      {t('works.details')}
                    </span>
                  )}
                </button>

                <div className="flex flex-col lg:col-span-4 lg:pt-1">
                  <p className="text-sm font-medium text-accent-text">
                    <span className="sr-only">{t(work.kindKey)}</span>
                    <span key={t(work.kindKey)} aria-hidden data-work-kind>
                      {t(work.kindKey)}
                    </span>
                  </p>
                  <h3 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-bold tracking-tight">
                    {name}
                  </h3>
                  <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-ink-soft md:text-lg md:leading-relaxed">
                    {t(work.blurbKey)}
                  </p>
                  <p className="mt-5 text-sm text-ink-soft">
                    {t('works.builtWith')} {work.techs.join(', ')}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-auto lg:pt-8">
                    <button
                      type="button"
                      onClick={() => open(work)}
                      className="rounded-full border border-ink/20 px-5 py-2.5 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                    >
                      {t('works.details')}
                    </button>
                    {work.url && (
                      <a
                        href={work.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium underline decoration-ink-soft underline-offset-4 transition-colors hover:decoration-accent"
                      >
                        {t(work.ctaKey ?? 'works.cta.live')}
                        <LuArrowUpRight aria-hidden className="size-4" />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>

      <WorkDetailModal
        work={selected}
        onClose={() => {
          setSelected(null);
          queueMicrotask(() => openerRef.current?.focus?.());
        }}
      />
    </section>
  );
}

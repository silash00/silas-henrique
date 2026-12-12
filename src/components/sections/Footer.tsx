import { useRef } from 'react';
import Container from '../Container';
import { pitch } from '../../data/pitch';
import { useT } from '../../i18n/useT';
import { gsap, MOTION_OK, SplitText, useGSAP } from '../../lib/gsap';

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const t = useT();
  const year = new Date().getFullYear();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        SplitText.create('[data-wordmark]', {
          type: 'chars',
          mask: 'chars',
          charsClass: 'split-char',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, {
              yPercent: 105,
              duration: 1.2,
              stagger: 0.035,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: root.current,
                start: 'top 85%',
                toggleActions: 'play none none reverse',
              },
            }),
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <footer ref={root} className="overflow-hidden pt-8 text-sm text-ink-soft">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* The year is baked in at build time; a new year may differ until the next deploy */}
          <p suppressHydrationWarning>
            © {year} {pitch.name}
          </p>
          <a href="#top" className="transition-colors hover:text-ink">
            {t('footer.top')}
          </a>
        </div>

        {/* Full-width signature; the name is already announced elsewhere */}
        <div className="@container mt-10 md:mt-14">
          <p
            data-wordmark
            aria-hidden
            className="display pb-[0.22em] text-[16.1cqw] leading-[0.78] whitespace-nowrap text-ink select-none"
          >
            {pitch.name}
          </p>
        </div>
      </Container>
    </footer>
  );
}

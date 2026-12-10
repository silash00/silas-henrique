import { useEffect, useRef } from 'react';
import { ScrollTrigger } from '../lib/gsap';

const TICKS = 41;

/**
 * Fixed tick ruler on the right edge that fills as the page scrolls.
 * Purely decorative: updates DOM attributes directly, no re-renders.
 */
export default function ScrollRuler() {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ticks = Array.from(listRef.current?.children ?? []) as HTMLElement[];
    let lastLit = -1;

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const lit = Math.round(self.progress * (TICKS - 1));
        if (lit === lastLit) return;
        lastLit = lit;
        ticks.forEach((tick, i) => {
          tick.toggleAttribute('data-on', i <= lit);
        });
      },
    });

    // Paint the initial state (e.g. after a reload mid-page)
    trigger.update();
    ticks.forEach((tick, i) =>
      tick.toggleAttribute(
        'data-on',
        i <= Math.round(trigger.progress * (TICKS - 1))
      )
    );

    return () => trigger.kill();
  }, []);

  return (
    <div
      ref={listRef}
      aria-hidden
      className="pointer-events-none fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-end gap-[5px] xl:flex"
    >
      {Array.from({ length: TICKS }, (_, i) => (
        <span
          key={i}
          className={`h-px bg-line transition-colors duration-200 data-[on]:bg-ink ${
            i % 10 === 0 ? 'w-4' : i % 5 === 0 ? 'w-3' : 'w-2'
          }`}
        />
      ))}
    </div>
  );
}

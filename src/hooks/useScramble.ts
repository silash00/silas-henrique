import { useCallback } from 'react';
import { gsap, MOTION_OK } from '../lib/gsap';

/**
 * Returns a handler that "decodes" an element's text in place.
 * The final text is read from `data-text` so repeated hovers never
 * scramble a half-decoded string.
 */
export function useScramble() {
  return useCallback((el: HTMLElement | null) => {
    if (!el || !window.matchMedia(MOTION_OK).matches) return;
    const text = el.dataset.text ?? el.textContent ?? '';
    gsap.to(el, {
      duration: 0.55,
      overwrite: true,
      scrambleText: { text, chars: 'lowerCase', speed: 0.7 },
    });
  }, []);
}

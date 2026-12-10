import { useEffect, useRef } from 'react';
import { ScrollTrigger } from '../lib/gsap';

type ParticlePortraitProps = {
  src: string;
  label: string;
  className?: string;
};

/** Pointer influence radius, in CSS pixels. */
const REPEL_RADIUS = 90;
/** How far particles drift away (px) once the hero has scrolled past. */
const DISPERSE_DISTANCE = 240;

/**
 * Renders a photo as a field of square "pixels" sized by darkness.
 * Pixels assemble on load, flee the pointer, and scatter as the hero
 * scrolls away. The loop sleeps whenever the field is at rest.
 */
export default function ParticlePortrait({
  src,
  label,
  className = '',
}: ParticlePortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let count = 0;
    let homeX = new Float32Array(0);
    let homeY = new Float32Array(0);
    let posX = new Float32Array(0);
    let posY = new Float32Array(0);
    let velX = new Float32Array(0);
    let velY = new Float32Array(0);
    let size = new Float32Array(0);
    let dirX = new Float32Array(0);
    let dirY = new Float32Array(0);

    let color = '#2a2be0';
    let image: HTMLImageElement | null = null;
    let assembled = false;
    let visible = true;
    let running = false;
    let frame = 0;
    let disperse = 0;
    const pointer = { x: 0, y: 0, active: false };

    const readColor = () => {
      const value = getComputedStyle(document.documentElement)
        .getPropertyValue('--accent')
        .trim();
      if (value) color = value;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.globalAlpha = 1 - (disperse / DISPERSE_DISTANCE) * 0.75;
      for (let i = 0; i < count; i++) {
        const s = size[i];
        ctx.fillRect(posX[i] - s / 2, posY[i] - s / 2, s, s);
      }
    };

    const step = () => {
      const r2 = REPEL_RADIUS * REPEL_RADIUS;
      let energy = 0;

      for (let i = 0; i < count; i++) {
        const tx = homeX[i] + dirX[i] * disperse;
        const ty = homeY[i] + dirY[i] * disperse;
        let ax = (tx - posX[i]) * 0.045;
        let ay = (ty - posY[i]) * 0.045;

        if (pointer.active) {
          const dx = posX[i] - pointer.x;
          const dy = posY[i] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const force = (1 - d / REPEL_RADIUS) * 2.6;
            ax += (dx / d) * force;
            ay += (dy / d) * force;
          }
        }

        velX[i] = (velX[i] + ax) * 0.84;
        velY[i] = (velY[i] + ay) * 0.84;
        posX[i] += velX[i];
        posY[i] += velY[i];
        energy += Math.abs(velX[i]) + Math.abs(velY[i]);
      }

      draw();

      if (visible && (pointer.active || energy / Math.max(count, 1) > 0.01)) {
        frame = requestAnimationFrame(step);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (reduced) {
        draw();
        return;
      }
      if (running || !visible) return;
      running = true;
      frame = requestAnimationFrame(step);
    };

    const build = () => {
      if (!image) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Sample the photo on a coarse grid: one pixel per cell
      const gap = width < 420 ? 5.5 : 7;
      const cols = Math.floor(width / gap);
      const rows = Math.floor(height / gap);
      const sampler = document.createElement('canvas');
      sampler.width = cols;
      sampler.height = rows;
      const sctx = sampler.getContext('2d', { willReadFrequently: true });
      if (!sctx) return;

      // Fit slightly inside the box, anchored to the bottom edge, so the
      // hair has breathing room and the shoulders sit on the baseline
      const scale =
        Math.max(cols / image.naturalWidth, rows / image.naturalHeight) * 0.9;
      const dw = image.naturalWidth * scale;
      const dh = image.naturalHeight * scale;
      const ox = (cols - dw) / 2;
      const oy = rows - dh;
      sctx.drawImage(image, ox, oy, dw, dh);
      const data = sctx.getImageData(0, 0, cols, rows).data;

      const points: number[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 4;
          const lum =
            (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) /
            255;
          // Head-and-shoulders mask: narrow around the head, widening
          // below the neck, so the wall's shadow never becomes pixels
          const u = (c - ox) / dw;
          const v = (r - oy) / dh;
          if (u < 0.03 || u > 0.97 || v < 0) continue;
          const halfWidth = v < 0.6 ? 0.25 : 0.25 + (v - 0.6) * 1.6;
          const edge = Math.min(
            1,
            Math.max(0, (halfWidth - Math.abs(u - 0.5)) / 0.05)
          );
          const tone = Math.min(1, Math.max(0, (0.86 - lum) / 0.66));
          const value = Math.pow(tone, 0.7) * edge;
          if (value < 0.06) continue;
          points.push(
            c * gap + gap / 2,
            r * gap + gap / 2,
            gap * (0.22 + 0.68 * value)
          );
        }
      }

      count = points.length / 3;
      homeX = new Float32Array(count);
      homeY = new Float32Array(count);
      posX = new Float32Array(count);
      posY = new Float32Array(count);
      velX = new Float32Array(count);
      velY = new Float32Array(count);
      size = new Float32Array(count);
      dirX = new Float32Array(count);
      dirY = new Float32Array(count);

      for (let p = 0; p < count; p++) {
        homeX[p] = points[p * 3];
        homeY[p] = points[p * 3 + 1];
        size[p] = points[p * 3 + 2];

        // Scatter direction: outward from the centre, biased upward
        const angle = Math.atan2(homeY[p] - height / 2, homeX[p] - width / 2);
        const spread = angle + (Math.random() - 0.5) * 1.2;
        const reach = 0.4 + Math.random() * 1.1;
        dirX[p] = Math.cos(spread) * reach;
        dirY[p] = Math.sin(spread) * reach - 0.6 * Math.random();

        if (!assembled && !reduced) {
          posX[p] = homeX[p] + (Math.random() - 0.5) * width * 1.4;
          posY[p] = homeY[p] + (Math.random() - 0.3) * height * 1.2;
        } else {
          posX[p] = homeX[p] + dirX[p] * disperse;
          posY[p] = homeY[p] + dirY[p] * disperse;
        }
      }

      assembled = true;
      draw();
      wake();
    };

    readColor();

    image = new Image();
    image.decoding = 'async';
    image.onload = build;
    image.src = src;

    // Rebuild when the box changes size
    let resizeFrame = 0;
    let lastWidth = 0;
    const resizeObserver = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      if (Math.abs(w - lastWidth) < 1) return;
      lastWidth = w;
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(build);
    });
    resizeObserver.observe(canvas);

    // Pause entirely while off-screen
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    visibilityObserver.observe(canvas);

    // Repaint in the new accent when the theme flips
    const themeObserver = new MutationObserver(() => {
      readColor();
      draw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const near =
        x > -REPEL_RADIUS &&
        y > -REPEL_RADIUS &&
        x < rect.width + REPEL_RADIUS &&
        y < rect.height + REPEL_RADIUS;
      pointer.x = x;
      pointer.y = y;
      if (near !== pointer.active || near) {
        pointer.active = near;
        wake();
      }
    };
    const onPointerLeave = () => {
      pointer.active = false;
      wake();
    };

    let trigger: ScrollTrigger | undefined;
    if (!reduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);

      trigger = ScrollTrigger.create({
        trigger: canvas,
        start: 'center 40%',
        end: 'bottom top',
        onUpdate: (self) => {
          disperse = self.progress * DISPERSE_DISTANCE;
          wake();
        },
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(resizeFrame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      trigger?.kill();
      if (image) image.onload = null;
    };
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={`block h-full w-full touch-pan-y ${className}`}
    />
  );
}

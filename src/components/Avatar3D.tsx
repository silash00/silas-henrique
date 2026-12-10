import { useEffect, useRef, type CSSProperties } from 'react';
import type { IconType } from 'react-icons';
import {
  SiFigma,
  SiGithub,
  SiNextdotjs,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si';
import { LuCoffee, LuHeadphones } from 'react-icons/lu';
import { ScrollTrigger } from '../lib/gsap';
import type { AvatarScene } from '../lib/avatarScene';

type Avatar3DProps = {
  src: string;
  /** Greyscale depth map (light = near) for the WebGL parallax version. */
  depthSrc: string;
  label: string;
  className?: string;
};

/** Palette tones the tiles are tinted with. */
const TONES = {
  red: 'var(--accent)',
  orange: 'var(--accent-text)',
  sand: 'var(--ink)',
} as const;

/** Tiles orbiting the figure; `y` is the orbit height as a share of the box. */
const ORBIT: readonly {
  Icon: IconType;
  y: number;
  tone: keyof typeof TONES;
}[] = [
  { Icon: SiReact, y: -0.34, tone: 'orange' },
  { Icon: SiTypescript, y: 0.04, tone: 'red' },
  { Icon: SiNextdotjs, y: -0.14, tone: 'sand' },
  { Icon: SiTailwindcss, y: 0.24, tone: 'orange' },
  { Icon: SiFigma, y: 0.38, tone: 'red' },
  { Icon: SiGithub, y: -0.26, tone: 'sand' },
  { Icon: LuCoffee, y: 0.14, tone: 'orange' },
  { Icon: LuHeadphones, y: -0.04, tone: 'red' },
];

const PERSPECTIVE = 1100;
/** With no pointer or scroll for this long, the figure settles and the loop stops. */
const IDLE_STOP_MS = 8000;
/** Extra wait after window load before fetching three.js. */
const UPGRADE_DELAY_MS = 1200;

/**
 * The 3D avatar turns toward the pointer (or sways on its own when idle)
 * while tool tiles orbit around it in depth; scrolling turns the orbit.
 *
 * It starts as a CSS-tilted image. Once the page is idle, a WebGL scene
 * (three.js, loaded on demand) takes over and displaces the image by its
 * depth map for real parallax. Reduced motion or no WebGL keeps the image.
 */
export default function Avatar3D({
  src,
  depthSrc,
  label,
  className = '',
}: Avatar3DProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tileRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const box = boxRef.current;
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!box || !image || !canvas) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = box.clientWidth;
    let height = box.clientHeight;
    let rect = box.getBoundingClientRect();
    let visible = true;
    let frame = 0;
    let lastFrameAt = 0;
    let clock = 0; // animation time, paused while asleep so nothing jumps
    let rotY = 0;
    let rotX = 0;
    let targetY = 0;
    let targetX = 0;
    let lastPointerAt = -Infinity;
    let lastActivityAt = performance.now();
    let scrollTurn = 0;
    let scene: AvatarScene | null = null;
    let cancelled = false;
    const tileState = ORBIT.map(() => ({ opacity: '', zIndex: '' }));

    const project = (x: number, y: number, z: number) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;
      const y1 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const s = PERSPECTIVE / (PERSPECTIVE - z2);
      return { x: width / 2 + x1 * s, y: height / 2 + y1 * s, z: z2, s };
    };

    const render = () => {
      if (scene) scene.render(rotY, rotX);
      else
        image.style.transform = `perspective(${PERSPECTIVE}px) rotateY(${rotY}rad) rotateX(${rotX}rad)`;

      const radius = width * (width < 420 ? 0.42 : 0.52);
      ORBIT.forEach((tile, i) => {
        const el = tileRefs.current[i];
        if (!el) return;
        const angle =
          (i / ORBIT.length) * Math.PI * 2 + clock * 0.00012 + scrollTurn;
        const bob = reduced ? 0 : Math.sin(clock * 0.0009 + i) * 6;
        const p = project(
          Math.cos(angle) * radius,
          tile.y * height + bob,
          Math.sin(angle) * radius * 0.85
        );
        const front = p.z > 0;
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%) scale(${p.s * 0.9})`;
        // Only touch opacity / z-index when they actually change
        const opacity = front
          ? '1'
          : (0.3 + 0.4 * (1 + p.z / radius)).toFixed(2);
        const zIndex = front ? '3' : '1';
        const state = tileState[i];
        if (state.opacity !== opacity)
          el.style.opacity = state.opacity = opacity;
        if (state.zIndex !== zIndex) el.style.zIndex = state.zIndex = zIndex;
      });
    };

    const step = (time: number) => {
      clock += Math.min(time - (lastFrameAt || time), 100);
      lastFrameAt = time;

      // Follow the pointer; sway gently once it has been idle a while; after
      // a longer quiet spell, settle to rest and stop the loop entirely
      const asleep = time - lastActivityAt > IDLE_STOP_MS;
      const idle = time - lastPointerAt > 2200;
      const goalY = asleep
        ? 0
        : idle
          ? Math.sin(clock * 0.0005) * 0.22
          : targetY;
      const goalX = asleep
        ? 0
        : idle
          ? Math.sin(clock * 0.0003) * 0.05
          : targetX;
      rotY += (goalY - rotY) * 0.06;
      rotX += (goalX - rotX) * 0.06;
      render();

      const settled =
        asleep && Math.abs(rotY) < 0.002 && Math.abs(rotX) < 0.002;
      frame = visible && !settled ? requestAnimationFrame(step) : 0;
      if (!frame) lastFrameAt = 0;
    };

    const start = () => {
      if (reduced) render();
      else if (!frame && visible) frame = requestAnimationFrame(step);
    };

    const wake = () => {
      lastActivityAt = performance.now();
      start();
    };

    const resizeObserver = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      rect = box.getBoundingClientRect();
      scene?.resize(width, height);
      if (reduced) render();
    });
    resizeObserver.observe(box);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    visibilityObserver.observe(box);

    // Cache the box position on scroll instead of measuring per pointer move
    const onScroll = () => {
      rect = box.getBoundingClientRect();
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx =
        (e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2);
      const ny =
        (e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2);
      targetY = Math.max(-1, Math.min(1, nx)) * 0.4;
      targetX = Math.max(-1, Math.min(1, ny)) * -0.12;
      lastPointerAt = performance.now();
      wake();
    };

    let trigger: ScrollTrigger | undefined;
    if (!reduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      trigger = ScrollTrigger.create({
        trigger: box,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          scrollTurn = self.progress * Math.PI;
          wake();
        },
      });
    }

    start();

    // WebGL parallax is an enhancement for pointer devices with headroom:
    // touch screens have no cursor to drive it, and Save-Data / low-memory
    // devices keep the lighter CSS tilt.
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const memory = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    const canUpgrade =
      !reduced &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !connection?.saveData &&
      !(memory !== undefined && memory <= 2);

    const upgrade = async () => {
      try {
        const { createAvatarScene } = await import('../lib/avatarScene');
        if (cancelled) return;
        const ready = await createAvatarScene(canvas, src, depthSrc);
        if (cancelled) {
          ready.dispose();
          return;
        }
        ready.resize(width, height);
        scene = ready;
        canvas.style.opacity = '1';
        image.style.opacity = '0';
        render();
      } catch {
        // No WebGL (or a load error): the CSS-tilted image stays in place
      }
    };

    // Wait for the page load, then a beat for the hero entrance, then idle
    // time, so the three.js chunk never competes with the first paint
    let delayId = 0;
    let idleId = 0;
    const schedule = () => {
      delayId = window.setTimeout(() => {
        idleId =
          typeof window.requestIdleCallback === 'function'
            ? window.requestIdleCallback(() => void upgrade(), {
                timeout: 2000,
              })
            : window.setTimeout(() => void upgrade(), 0);
      }, UPGRADE_DELAY_MS);
    };
    if (canUpgrade) {
      if (document.readyState === 'complete') schedule();
      else window.addEventListener('load', schedule, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
      window.clearTimeout(delayId);
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
      scene?.dispose();
      // Hand the box back to the plain image
      canvas.style.opacity = '0';
      image.style.opacity = '';
      image.style.transform = '';
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      trigger?.kill();
    };
  }, [src, depthSrc]);

  return (
    <div
      ref={boxRef}
      className={`relative h-full w-full touch-pan-y ${className}`}
    >
      {/* Soft glow behind the figure, in the accent colour */}
      <div
        aria-hidden
        className="absolute inset-[12%] z-0 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_22%,transparent),transparent)]"
      />
      <img
        ref={imageRef}
        src={src}
        alt={label}
        width={687}
        height={900}
        fetchPriority="high"
        className="absolute inset-0 z-[2] h-full w-full object-contain transition-opacity duration-500 will-change-transform"
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        style={{ opacity: 0 }}
        className="absolute inset-0 z-[2] h-full w-full transition-opacity duration-500"
      />
      {ORBIT.map(({ Icon, tone }, i) => (
        <span
          key={i}
          ref={(el) => {
            tileRefs.current[i] = el;
          }}
          aria-hidden
          style={{ opacity: 0, '--tile': TONES[tone] } as CSSProperties}
          className="pointer-events-none absolute top-0 left-0 inline-flex size-10 items-center justify-center rounded-xl border border-[color-mix(in_srgb,var(--tile)_55%,transparent)] bg-[color-mix(in_srgb,var(--tile)_14%,var(--paper))] text-[var(--tile)] shadow-[0_0_28px_-6px_color-mix(in_srgb,var(--tile)_60%,transparent)] will-change-transform sm:size-12"
        >
          <Icon className="size-5 sm:size-6" />
        </span>
      ))}
    </div>
  );
}

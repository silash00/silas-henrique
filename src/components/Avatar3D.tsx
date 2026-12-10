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

type Avatar3DProps = {
  src: string;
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

/**
 * The 3D avatar tilts toward the pointer (or sways on its own when idle)
 * while tool tiles orbit around it in depth; scrolling turns the orbit.
 */
export default function Avatar3D({
  src,
  label,
  className = '',
}: Avatar3DProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const tileRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const box = boxRef.current;
    const image = imageRef.current;
    if (!box || !image) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = box.clientWidth;
    let height = box.clientHeight;
    let visible = true;
    let frame = 0;
    let rotY = 0;
    let rotX = 0;
    let targetY = 0;
    let targetX = 0;
    let lastPointerAt = -Infinity;
    let scrollTurn = 0;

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

    const render = (time: number) => {
      image.style.transform = `perspective(${PERSPECTIVE}px) rotateY(${rotY}rad) rotateX(${rotX}rad)`;

      const radius = width * (width < 420 ? 0.42 : 0.52);
      ORBIT.forEach((tile, i) => {
        const el = tileRefs.current[i];
        if (!el) return;
        const angle =
          (i / ORBIT.length) * Math.PI * 2 +
          (reduced ? 0 : time * 0.00012) +
          scrollTurn;
        const bob = reduced ? 0 : Math.sin(time * 0.0009 + i) * 6;
        const p = project(
          Math.cos(angle) * radius,
          tile.y * height + bob,
          Math.sin(angle) * radius * 0.85
        );
        const front = p.z > 0;
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%) scale(${p.s * 0.9})`;
        el.style.opacity = String(front ? 1 : 0.3 + 0.4 * (1 + p.z / radius));
        el.style.zIndex = front ? '3' : '1';
      });
    };

    const step = (time: number) => {
      // Follow the pointer, or sway gently once it has been idle a while
      const idle = time - lastPointerAt > 2200;
      const goalY = idle ? Math.sin(time * 0.0005) * 0.22 : targetY;
      const goalX = idle ? Math.sin(time * 0.0003) * 0.05 : targetX;
      rotY += (goalY - rotY) * 0.06;
      rotX += (goalX - rotX) * 0.06;
      render(time);
      frame = visible ? requestAnimationFrame(step) : 0;
    };

    const start = () => {
      if (reduced) render(0);
      else if (!frame && visible) frame = requestAnimationFrame(step);
    };

    const resizeObserver = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      if (reduced) render(0);
    });
    resizeObserver.observe(box);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    visibilityObserver.observe(box);

    const onPointerMove = (e: PointerEvent) => {
      const rect = box.getBoundingClientRect();
      const nx =
        (e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2);
      const ny =
        (e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2);
      targetY = Math.max(-1, Math.min(1, nx)) * 0.4;
      targetX = Math.max(-1, Math.min(1, ny)) * -0.12;
      lastPointerAt = performance.now();
    };

    let trigger: ScrollTrigger | undefined;
    if (!reduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      trigger = ScrollTrigger.create({
        trigger: box,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          scrollTurn = self.progress * Math.PI;
        },
      });
    }

    start();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      trigger?.kill();
    };
  }, []);

  return (
    <div ref={boxRef} className={`relative h-full w-full ${className}`}>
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
        className="absolute inset-0 z-[2] h-full w-full object-contain will-change-transform"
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

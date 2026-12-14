import type { MessageKey } from '../i18n';

export type WorkMedia = {
  /** Still frame shown on the page (16:10). */
  thumb: string;
  /** Screen recording played inside the details dialog. */
  video?: string;
};

export type WorkItem = {
  id: string;
  nameKey: MessageKey;
  kindKey: MessageKey;
  blurbKey: MessageKey;
  detailKey: MessageKey;
  techs: readonly string[];
  media: WorkMedia;
  url?: string;
  /** Label for the `url` link; defaults to the live-site label. */
  ctaKey?: MessageKey;
};

const asset = (file: string) => `${import.meta.env.BASE_URL}portfolio/${file}`;

export const WORKS: readonly WorkItem[] = [
  {
    id: 'notchinho',
    nameKey: 'works.notchinho.name',
    kindKey: 'works.notchinho.kind',
    blurbKey: 'works.notchinho.blurb',
    detailKey: 'works.notchinho.detail',
    techs: ['Swift', 'SwiftUI', 'AppKit', 'GitHub Actions'],
    media: {
      thumb: asset('notchinho-thumb.webp'),
    },
    url: 'https://github.com/silash00/Notchinho',
    ctaKey: 'works.cta.repo',
  },
  {
    id: 'essencia',
    nameKey: 'works.essencia.name',
    kindKey: 'works.essencia.kind',
    blurbKey: 'works.essencia.blurb',
    detailKey: 'works.essencia.detail',
    techs: ['React', 'TypeScript', 'Pix', 'Vite'],
    media: {
      thumb: asset('essencia-thumb.webp'),
      video: asset('essencia.webm'),
    },
    url: 'https://essencia-burguer.com.br/',
  },
  {
    id: 'loop',
    nameKey: 'works.loop.name',
    kindKey: 'works.loop.kind',
    blurbKey: 'works.loop.blurb',
    detailKey: 'works.loop.detail',
    techs: ['Next.js', 'Prismic', 'Framer Motion', 'Tailwind'],
    media: {
      thumb: asset('loop-thumb.webp'),
      video: asset('loop.webm'),
    },
  },
  {
    id: 'icp',
    nameKey: 'works.icp.name',
    kindKey: 'works.icp.kind',
    blurbKey: 'works.icp.blurb',
    detailKey: 'works.icp.detail',
    techs: ['Next.js', 'React', 'Embla', 'Tailwind'],
    media: {
      thumb: asset('icp-thumb.webp'),
      video: asset('icp.webm'),
    },
    url: 'https://icp-store.vercel.app/',
  },
  {
    id: 'jd',
    nameKey: 'works.jd.name',
    kindKey: 'works.jd.kind',
    blurbKey: 'works.jd.blurb',
    detailKey: 'works.jd.detail',
    techs: ['React', 'Supabase', 'Tailwind', 'Zod'],
    media: {
      thumb: asset('jd-thumb.webp'),
      video: asset('jd.webm'),
    },
    url: 'https://jd-ergonomia.vercel.app/',
  },
];

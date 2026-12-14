import { useState } from 'react';
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react';
import { LuArrowUpRight, LuX } from 'react-icons/lu';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useT } from '../../i18n/useT';
import type { WorkItem } from '../../data/works';

type WorkDetailModalProps = {
  work: WorkItem | null;
  onClose: () => void;
};

export default function WorkDetailModal({
  work,
  onClose,
}: WorkDetailModalProps) {
  const t = useT();
  // Keep the last project mounted so the panel can animate out with content
  const [shown, setShown] = useState<WorkItem | null>(work);
  if (work && work !== shown) setShown(work);

  return (
    <Dialog
      open={work !== null}
      onClose={onClose}
      transition
      className="relative z-[100]"
    >
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-ink/55 backdrop-blur-sm transition duration-300 ease-out data-closed:opacity-0"
      />

      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-3 sm:p-6">
          {shown && (
            <DialogPanel
              transition
              className="relative w-full max-w-[min(64rem,calc(60dvh*1.6))] overflow-hidden rounded-[24px] bg-paper text-ink shadow-2xl transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-closed:translate-y-6 data-closed:scale-[0.98] data-closed:opacity-0 motion-reduce:data-closed:translate-y-0 motion-reduce:data-closed:scale-100"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label={t('works.modal.close')}
                className="absolute top-3 right-3 z-10 inline-flex size-10 items-center justify-center rounded-full bg-paper/90 text-ink shadow-sm backdrop-blur transition-colors hover:bg-ink hover:text-paper"
              >
                <LuX aria-hidden className="size-5" />
              </button>

              <div className="aspect-[16/10] bg-surface">
                <WorkMedia work={shown} />
              </div>

              <div className="grid gap-6 p-6 md:grid-cols-12 md:gap-10 md:p-10">
                <div className="md:col-span-5">
                  <p className="text-sm font-medium text-accent-text">
                    {t(shown.kindKey)}
                  </p>
                  <DialogTitle className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
                    {t(shown.nameKey)}
                  </DialogTitle>
                  {shown.url && (
                    <a
                      href={shown.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-fg transition-transform hover:-translate-y-0.5"
                    >
                      {t(shown.ctaKey ?? 'works.cta.live')}
                      <LuArrowUpRight aria-hidden className="size-4" />
                    </a>
                  )}
                </div>

                <div className="md:col-span-7">
                  <p className="text-base leading-relaxed text-ink-soft md:text-lg md:leading-relaxed">
                    {t(shown.detailKey)}
                  </p>
                  <p className="mt-6 text-sm text-ink-soft">
                    {t('works.builtWith')} {shown.techs.join(', ')}
                  </p>
                </div>
              </div>
            </DialogPanel>
          )}
        </div>
      </div>
    </Dialog>
  );
}

function WorkMedia({ work }: { work: WorkItem }) {
  const reduced = usePrefersReducedMotion();
  const { thumb, video } = work.media;

  // The video only mounts inside the open dialog, never on the page itself
  if (video && !reduced) {
    return (
      <video
        key={video}
        className="h-full w-full object-cover object-top"
        src={video}
        poster={thumb}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
      />
    );
  }

  return (
    <img className="h-full w-full object-cover object-top" src={thumb} alt="" />
  );
}

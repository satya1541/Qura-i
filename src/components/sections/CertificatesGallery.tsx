'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Expand, ShieldCheck, X } from 'lucide-react';
import type { RecognitionContent } from '@/lib/content';
import { StaggerCard, StaggerGroup } from '@/components/motion/scroll-reveal';

interface CertificatesGalleryProps {
  certificates: RecognitionContent[];
}

/**
 * Interactive 3-column gallery showcasing verified management-system & compliance certificates
 * with portrait WebP document previews, certificate IDs, validity dates, and full-size lightbox.
 */
export function CertificatesGallery({ certificates }: CertificatesGalleryProps) {
  const [selected, setSelected] = useState<RecognitionContent | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  if (certificates.length === 0) return null;

  return (
    <>
      <StaggerGroup
        data-testid="certificates-gallery-grid"
        className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {certificates.map((cert, idx) => (
          <StaggerCard key={cert.certificateNumber} index={idx} className="flex">
            <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-surface-light shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-charcoal/20 hover:shadow-md">
            {cert.imageSrc && (
              <button
                type="button"
                onClick={() => setSelected(cert)}
                aria-label={`Inspect ${cert.name} certificate`}
                className="group relative aspect-[3/4] w-full overflow-hidden border-b border-charcoal/[0.08] bg-offwhite text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
              >
                <Image
                  src={cert.imageSrc}
                  alt={cert.imageAlt ?? `${cert.name} official certificate`}
                  fill
                  sizes="(max-width: 639px) 94vw, (max-width: 1023px) 46vw, 31vw"
                  className="object-contain p-3 transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-charcoal/10 bg-surface-light/95 px-2.5 py-1 font-mono text-[11px] font-medium text-charcoal shadow-xs backdrop-blur-sm transition-colors group-hover:bg-navy group-hover:text-white">
                  <Expand strokeWidth={1.6} className="h-3 w-3" />
                  <span>Inspect</span>
                </span>
              </button>
            )}

            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-pod-accent-text">
                    <ShieldCheck strokeWidth={1.6} className="h-3.5 w-3.5" />
                    <span>{cert.certificateNumber}</span>
                  </span>
                  {cert.expiryDate && (
                    <span className="font-mono text-[11px] text-muted-light">
                      {`${cert.issueDate} → ${cert.expiryDate}`}
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 font-heading text-base font-medium leading-snug text-charcoal">
                  {cert.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-electric">{cert.issuer}</p>

                {cert.scope && (
                  <p className="mt-2.5 text-xs leading-relaxed text-muted-light">{cert.scope}</p>
                )}
              </div>
            </div>
            </article>
          </StaggerCard>
        ))}
      </StaggerGroup>

      {/* Full-size Certificate Lightbox */}
      {selected?.imageSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/85 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-surface-light shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-charcoal/10 px-5 py-3.5">
              <div>
                <h3 className="font-heading text-sm font-medium text-charcoal sm:text-base">
                  {selected.name}
                </h3>
                <p className="font-mono text-xs text-muted-light">
                  {`${selected.certificateNumber} · ${selected.issuer}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close certificate preview"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-charcoal/15 text-charcoal hover:bg-offwhite"
              >
                <X strokeWidth={1.6} className="h-4 w-4" />
              </button>
            </div>
            <div className="relative flex-1 overflow-auto bg-offwhite p-4 sm:p-6">
              <div className="relative mx-auto aspect-[3/4] max-h-[75vh] w-auto">
                <Image
                  src={selected.imageSrc}
                  alt={selected.imageAlt ?? selected.name}
                  fill
                  sizes="(max-width: 768px) 92vw, 720px"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

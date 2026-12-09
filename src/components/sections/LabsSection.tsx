import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent, ServiceContent } from '@/lib/content';
import { MaskedReveal, RevealRule, StaggerCard, StaggerGroup } from '@/components/motion/scroll-reveal';

interface LabsSectionProps {
  section: HomeContent['labsSection'];
  services: ServiceContent[];
}

/**
 * Homepage Section 4: Thynx Labs full-bleed dark hardware showcase with
 * macro photography of the ThynxAI edge compute box on a multilayer PCB.
 */
export function LabsSection({ section, services }: LabsSectionProps) {
  const featuredServices = services.slice(0, 6);

  return (
    <section className="relative overflow-hidden bg-navy text-white">
      {/* Full-bleed edge-to-edge macro hardware photography blended into deep navy */}
      <div className="relative min-h-[460px] lg:min-h-[540px]">
        <div className="relative h-64 w-full sm:h-80 lg:absolute lg:inset-0 lg:h-full">
          <Image
            src={section.visualSrc}
            alt={section.visualAlt}
            fill
            sizes="100vw"
            className="object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-navy via-navy/85 to-transparent lg:block lg:w-3/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy to-transparent"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-xl">
            <MaskedReveal>
              <p className="text-xs font-medium text-pod-accent">{section.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-3 font-heading text-3xl font-medium leading-tight text-white sm:text-4xl lg:text-[2.75rem]">
                {section.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-4 text-base leading-relaxed text-muted-dark">
                {section.description}
              </p>
            </MaskedReveal>
            <p className="mt-3 font-heading text-xs font-medium tracking-wide text-white/75">
              {section.divisionBadge}
            </p>
            <div className="mt-7">
              <Link
                href={section.cta.href}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-offwhite px-5 font-heading text-sm font-medium text-navy transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.98]"
              >
                <span>{section.cta.label}</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet hairline specification index (no uniform rounded box grid) */}
      <div>
        <RevealRule tone="dark" />
        <StaggerGroup className="mx-auto grid max-w-7xl px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
          {featuredServices.map((service, idx) => (
            <StaggerCard key={service.slug} index={idx} tone="dark" drawBottomRule className="md:px-4 md:first:pl-0">
              <Link
                href={`/labs/${service.slug}`}
                className="group block py-6 transition-colors duration-150 hover:bg-white/[0.02]"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs tabular-nums text-pod-accent">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-heading text-base font-medium text-white group-hover:text-pod-accent">
                    {service.title}
                  </h3>
                </div>
                <p className="mt-2 pl-7 text-sm leading-relaxed text-muted-dark">
                  {service.description}
                </p>
              </Link>
            </StaggerCard>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}

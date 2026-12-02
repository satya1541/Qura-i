import Link from 'next/link';
import { ArrowRight, Cpu } from 'lucide-react';
import type { HomeContent, ServiceContent } from '@/lib/content';

interface LabsSectionProps {
  section: HomeContent['labsSection'];
  services: ServiceContent[];
}

/**
 * Homepage Section 4: Thynx Labs (engineering division of Thynx AI Private Limited).
 */
export function LabsSection({ section, services }: LabsSectionProps) {
  const featuredServices = services.slice(0, 6);

  return (
    <section className="bg-navy py-16 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric">
              {section.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-tight text-white sm:text-4xl">
              {section.heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-dark">
              {section.description}
            </p>
            <p className="mt-4 rounded-lg border border-graphite-border bg-navy-elevated px-3.5 py-2.5 font-mono text-xs text-muted-dark">
              {section.divisionBadge}
            </p>

            <div className="mt-7">
              <Link
                href={section.cta.href}
                className="inline-flex items-center gap-2 rounded-lg bg-electric px-5 py-3 font-heading text-sm font-semibold text-white transition-colors duration-200 hover:bg-electric-hover"
              >
                <span>{section.cta.label}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {featuredServices.map((service, idx) => (
              <div
                key={service.slug}
                className="rounded-xl border border-graphite-border bg-navy-elevated/80 p-5 transition-colors duration-200 hover:border-electric/60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-pod-accent">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <Cpu className="h-4 w-4 text-electric" />
                </div>
                <h3 className="mt-3 font-heading text-base font-bold text-white">
                  {service.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-dark">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

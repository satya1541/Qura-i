import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getFormsContent, getHomeContent, getPromoContent, getServicesContent } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { LabsPcbStage } from '@/components/3d/LabsPcbStage';
import { LabsEnquiryForm } from '@/components/forms/LabsEnquiryForm';
import {
  LedgerItem,
  MaskedReveal,
  StaggerGroup,
  StaggerTableBody,
  StaggerTableRow,
} from '@/components/motion/scroll-reveal';

export const metadata: Metadata = buildPageMetadata({
  title: 'Thynx Labs | IoT, PCB & Embedded Engineering — ThynxAI',
  description:
    'Thynx Labs is the engineering division of Thynx AI Private Limited for IoT, AIoT, PCB design, embedded systems, and hardware prototyping.',
  path: '/labs',
  ogImage: '/images/generated/labs-edge-pcb.webp',
  siteName: 'Thynx Labs',
});

/**
 * Thynx Labs landing page: 3D PCB Hero, dynamic promo slot, 12 service categories,
 * structured engineering overview & FAQ, and 7-step consultation intake.
 */
export default function LabsPage() {
  const { labsSection } = getHomeContent();
  const services = getServicesContent();
  const promo = getPromoContent();
  const forms = getFormsContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-labs"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Thynx Labs', path: '/labs' },
            ]),
            {
              '@type': 'CollectionPage',
              '@id': `${baseUrl}/labs#webpage`,
              url: `${baseUrl}/labs`,
              name: 'Thynx Labs | IoT, PCB & Embedded Engineering — ThynxAI',
              description:
                'Thynx Labs is the engineering division of Thynx AI Private Limited for IoT, AIoT, PCB design, embedded systems, and hardware prototyping.',
              isPartOf: { '@id': getWebsiteId() },
              about: { '@id': `${baseUrl}/labs#thynx-labs` },
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: services.length,
                itemListElement: services.map((service, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  item: {
                    '@type': 'Service',
                    name: service.title,
                    url: `${baseUrl}/labs/${service.slug}`,
                    description: service.description,
                    provider: { '@id': getOrganizationId() },
                  },
                })),
              },
            },
          ],
        }}
      />

      {/* 1. 3D PCB Hero */}
      <section className="bg-navy pb-16 pt-24 text-white sm:pb-24 sm:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="thynx-curtain-rise font-heading text-xs font-medium tracking-wide text-pod-accent">{labsSection.divisionBadge}</p>
              <h1 className="thynx-curtain-rise thynx-curtain-d1 mt-3 font-heading text-4xl font-medium leading-[1.08] text-white sm:text-5xl">
                {labsSection.heading}
              </h1>
              <p className="thynx-curtain-rise thynx-curtain-d2 mt-4 text-base leading-relaxed text-muted-dark">
                {labsSection.description}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#labs-services"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-offwhite px-5 font-heading text-sm font-medium text-navy hover:bg-white"
                >
                  <span>Browse 12 service categories</span>
                  <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                </a>
                <a
                  href="#enquiry"
                  className="inline-flex h-11 items-center rounded-lg border border-white/15 px-5 font-heading text-sm font-medium text-white hover:border-pod-accent"
                >
                  Start consultation
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LabsPcbStage />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Active Promo Slot read from content/promo.json paired with hardware studio visual */}
      {promo && (
        <section
          data-testid="labs-promo-slot"
          className="border-b border-charcoal/[0.08] bg-surface-light py-14"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <MaskedReveal>
                <span className="font-heading text-xs font-medium tracking-wide text-electric">Featured engineering programme</span>
              </MaskedReveal>
              <MaskedReveal delay={0.07}>
                <h2 className="mt-1.5 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                  {promo.heading}
                </h2>
              </MaskedReveal>
              <MaskedReveal delay={0.14} variant="intro">
                <p className="mt-2.5 text-sm leading-relaxed text-muted-light sm:text-base">
                  {promo.supportingText}
                </p>
              </MaskedReveal>
              <div className="mt-5">
                <Link
                  href={promo.ctaUrl}
                  className="group inline-flex h-11 items-center gap-2 rounded-lg bg-navy px-5 font-heading text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-electric active:scale-[0.98]"
                >
                  <span>{promo.ctaLabel}</span>
                  <ArrowRight
                    strokeWidth={1.5}
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-charcoal/10 bg-navy">
                <Image
                  src="/images/generated/tech-edge-rack.webp"
                  alt="Precision anodized ThynxAI edge-AI hardware gateway over multilayer PCB"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-right"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. All 12 Service Categories linking to dedicated pages */}
      <section id="labs-services" className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-electric">Service catalogue (12 disciplines)</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                What engineering services does Thynx Labs deliver?
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-base leading-relaxed text-muted-light">
                Thynx Labs is the dedicated hardware, IoT, PCB design, firmware, and embedded systems
                engineering division of Thynx AI Private Limited. Teams can engage a single discipline
                or partner across full-cycle architecture, physical bench prototyping, validation
                testing, and production readiness handover alongside{' '}
                <Link href="/technology" className="text-electric underline underline-offset-4 hover:text-charcoal">
                  core platform engineering capabilities
                </Link>
                .
              </p>
            </MaskedReveal>
          </div>

          <StaggerGroup className="mt-10">
            {services.map((service, idx) => (
              <LedgerItem key={service.slug} index={idx}>
                <Link
                  href={`/labs/${service.slug}`}
                  className="group grid items-center gap-3 py-5 transition-colors duration-150 hover:bg-surface-light sm:grid-cols-12 sm:px-3"
                >
                  <div className="flex items-baseline gap-3 sm:col-span-5">
                    <span className="font-mono text-xs tabular-nums text-electric">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-heading text-base font-medium text-charcoal group-hover:text-electric">
                      {service.title}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-light sm:col-span-5">{service.description}</p>
                  <span className="font-heading text-xs font-medium tracking-wide text-electric sm:col-span-2 sm:text-right">
                    Inspect scope →
                  </span>
                </Link>
              </LedgerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 4. Engineering delivery lifecycle & common client questions */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <MaskedReveal>
                <p className="font-heading text-xs font-medium tracking-wide text-electric">Delivery governance</p>
              </MaskedReveal>
              <MaskedReveal delay={0.07}>
                <h2 className="mt-2 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                  How projects progress from feasibility to pilot manufacturing
                </h2>
              </MaskedReveal>
              <MaskedReveal delay={0.14} variant="intro">
                <p className="mt-3 text-base leading-relaxed text-muted-light">
                  Every Thynx Labs programme follows gated engineering milestones designed to retire
                  technical, electrical, and supply-chain risk before tooling or pilot runs begin. The
                  same internal rigor powers the hardware nodes inside{' '}
                  <Link href="/qura" className="text-electric underline underline-offset-4 hover:text-charcoal">
                    QurA-I
                  </Link>
                  ,{' '}
                  <Link href="/qura/pod" className="text-electric underline underline-offset-4 hover:text-charcoal">
                    QurA-Pod
                  </Link>
                  , and{' '}
                  <Link href="/qura/move" className="text-electric underline underline-offset-4 hover:text-charcoal">
                    QurA-I Move
                  </Link>
                  .
                </p>
              </MaskedReveal>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-charcoal/15 font-mono text-xs text-muted-light">
                      <th className="py-2.5 pr-4 font-normal">Gate</th>
                      <th className="py-2.5 font-normal">Engineering Focus</th>
                    </tr>
                  </thead>
                  <StaggerTableBody className="divide-y divide-charcoal/[0.08]">
                    <StaggerTableRow index={0}>
                      <td className="py-3 pr-4 font-medium text-charcoal">01 · Discovery &amp; PoC</td>
                      <td className="py-3 text-muted-light">
                        System requirements, BOM feasibility, sensor selection, and risk validation.
                      </td>
                    </StaggerTableRow>
                    <StaggerTableRow index={1}>
                      <td className="py-3 pr-4 font-medium text-charcoal">02 · Schematic &amp; PCB</td>
                      <td className="py-3 text-muted-light">
                        Multi-layer schematic capture, power/RF isolation, layout, and DFM review.
                      </td>
                    </StaggerTableRow>
                    <StaggerTableRow index={2}>
                      <td className="py-3 pr-4 font-medium text-charcoal">03 · Firmware &amp; Edge AI</td>
                      <td className="py-3 text-muted-light">
                        Board bring-up, RTOS or embedded Linux drivers, telemetry stacks, and OTA.
                      </td>
                    </StaggerTableRow>
                    <StaggerTableRow index={3}>
                      <td className="py-3 pr-4 font-medium text-charcoal">04 · Validation &amp; DFM</td>
                      <td className="py-3 text-muted-light">
                        Test harnesses, pre-compliance bench checks, and pilot production handover.
                      </td>
                    </StaggerTableRow>
                  </StaggerTableBody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-6">
              <MaskedReveal>
                <p className="font-heading text-xs font-medium tracking-wide text-electric">Frequently asked questions</p>
              </MaskedReveal>
              <MaskedReveal delay={0.07}>
                <h2 className="mt-2 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                  Common questions about Thynx Labs engagements
                </h2>
              </MaskedReveal>
              <StaggerGroup className="mt-6">
                <LedgerItem index={0} className="py-4">
                  <h3 className="font-heading text-base font-medium text-charcoal">
                    Is Thynx Labs a separate company from Thynx AI Private Limited?
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-light">
                    No. Thynx Labs operates as the dedicated IoT, embedded systems, PCB, and product
                    engineering division within{' '}
                    <Link href="/about" className="text-electric underline underline-offset-4 hover:text-charcoal">
                      Thynx AI Private Limited
                    </Link>
                    , sharing unified engineering standards and leadership.
                  </p>
                </LedgerItem>
                <LedgerItem index={1} className="py-4">
                  <h3 className="font-heading text-base font-medium text-charcoal">
                    Can clients book PCB layout, firmware, or architecture reviews independently?
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-light">
                    Yes. While many programmes run end to end from concept through pilot readiness,
                    teams regularly engage Thynx Labs for focused architecture audits, schematic
                    reviews, board bring-up, or manufacturing-readiness consultation.
                  </p>
                </LedgerItem>
                <LedgerItem index={2} className="py-4">
                  <h3 className="font-heading text-base font-medium text-charcoal">
                    How are project files and NDA preferences handled during scoping?
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-light">
                    NDA preference is captured in the consultation form below before engineering review,
                    and supporting specifications (PDF, DOC/DOCX, or CAD exports up to 20 MB) are
                    stored in private intake storage governed by our{' '}
                    <Link href="/privacy" className="text-electric underline underline-offset-4 hover:text-charcoal">
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </LedgerItem>
              </StaggerGroup>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 7-step Thynx Labs Consultation & Technical Enquiry */}
      <section
        id="enquiry"
        className="border-t border-charcoal/[0.08] bg-offwhite py-16 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-4">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-electric">Project scoping · 7 steps</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                Start a Thynx Labs hardware or embedded programme
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
                Share your engineering brief, target service discipline, budget envelope, and
                supporting schematics or specifications. NDA preference is recorded upfront.
              </p>
            </MaskedReveal>
          </div>
          <div className="lg:col-span-8">
            <LabsEnquiryForm forms={forms} services={services} />
          </div>
        </div>
      </section>
    </article>
  );
}

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { getFormsContent, getQuraPodContent, getSiteContent } from '@/lib/content';
import { hasSuppliedPodGlb } from '@/lib/pod-asset';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { PodSequenceStage } from '@/components/3d/PodSequenceStage';
import { PodOrbitViewer } from '@/components/3d/PodOrbitViewer';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';
import { ProductEnquiryForm } from '@/components/forms/ProductEnquiryForm';
import { PodWorkflowMockups } from '@/components/ui/PodWorkflowMockups';
import { RevealBlock } from '@/components/ui/MotionPrimitives';
import {
  LedgerItem,
  MaskedReveal,
  RevealRule,
  StaggerCard,
  StaggerGroup,
  StaggerTableBody,
  StaggerTableRow,
} from '@/components/motion/scroll-reveal';

export async function generateMetadata(): Promise<Metadata> {
  const pod = getQuraPodContent();
  return buildPageMetadata({
    title: pod.seo.title,
    description: pod.seo.description,
    path: '/qura/pod',
    ogImage: '/images/generated/pod-hero-twilight.webp',
    siteName: 'QurA-I',
  });
}

export default function QuraPodPage() {
  const pod = getQuraPodContent();
  const site = getSiteContent();
  const forms = getFormsContent();
  const hasCustomGlb = hasSuppliedPodGlb();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-qura-pod"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'QurA-I', path: '/qura' },
              { name: 'QurA-Pod', path: '/qura/pod' },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/qura/pod#webpage`,
              url: `${baseUrl}/qura/pod`,
              name: pod.seo.title,
              description: pod.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              about: { '@id': `${baseUrl}/qura/pod#product` },
            },
            {
              '@type': 'Product',
              '@id': `${baseUrl}/qura/pod#product`,
              name: 'QurA-Pod',
              description: pod.seo.description,
              url: `${baseUrl}/qura/pod`,
              image: [
                `${baseUrl}/images/generated/pod-hero-twilight.webp`,
                `${baseUrl}/images/generated/pod-exploded-studio.webp`,
                `${baseUrl}/images/generated/pod-interior-studio.webp`,
              ],
              brand: { '@type': 'Brand', name: 'QurA-I' },
              manufacturer: { '@id': getOrganizationId() },
              category: 'Modular Containerized Healthcare Pod',
              isRelatedTo: [
                { '@id': `${baseUrl}/qura#product` },
                { '@id': `${baseUrl}/qura/connect#software` },
              ],
            },
          ],
        }}
      />
      {/* 1. 4-stage interactive 3D scroll sequence as the immediate hero canvas */}
      <h1 className="sr-only">{pod.hero.heading}</h1>
      <PodSequenceStage
        stages={pod.scrollStages}
        conceptCaption={pod.conceptCaption}
        hasCustomGlb={hasCustomGlb}
      />

      {/* 2. Product overview (PRD §7.2 #2) */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">{pod.overview.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
                {pod.overview.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-4 text-base leading-relaxed text-muted-light">{pod.overview.body}</p>
            </MaskedReveal>
          </div>
          <StaggerGroup className="lg:col-span-5">
            {pod.overview.highlights.map((item, idx) => (
              <LedgerItem key={item.label} index={idx} className="py-4">
                <span className="block font-mono text-xs text-muted-light">{item.label}</span>
                <span className="mt-1 block font-heading text-base font-medium text-charcoal">
                  {item.value}
                </span>
              </LedgerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 3. Container-based infrastructure (PRD §7.2 #3) */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">{pod.containerInfra.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium leading-tight text-charcoal">
                {pod.containerInfra.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-4 text-base leading-relaxed text-muted-light">
                {pod.containerInfra.description}
              </p>
            </MaskedReveal>
            <StaggerGroup as="ul" className="mt-6">
              {pod.containerInfra.points.map((pt, idx) => (
                <LedgerItem key={pt} as="li" index={idx} className="py-3 text-sm text-charcoal">
                  {pt}
                </LedgerItem>
              ))}
            </StaggerGroup>
          </div>
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-charcoal/10 bg-navy">
              <Image
                src={pod.containerInfra.visualSrc}
                alt={pod.containerInfra.visualAlt}
                width={1376}
                height={768}
                sizes="(max-width: 1023px) 100vw, 58vw"
                className="h-auto w-full object-cover"
              />
            </div>
            <p className="mt-2 font-mono text-xs text-muted-light">{pod.conceptCaption}</p>
          </div>
        </div>
      </section>

      {/* 4. Exterior and interior visualization (PRD §7.2 #4) */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MaskedReveal>
            <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">
              {pod.visualizationGallery.eyebrow}
            </p>
          </MaskedReveal>
          <MaskedReveal delay={0.07}>
            <h2 className="mt-2 max-w-2xl font-heading text-3xl font-medium text-charcoal">
              {pod.visualizationGallery.heading}
            </h2>
          </MaskedReveal>

          <StaggerGroup className="mt-10 grid gap-8 lg:grid-cols-3">
            {pod.visualizationGallery.items.map((item, idx) => (
              <StaggerCard key={item.title} index={idx}>
                <figure className="space-y-3">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl border border-charcoal/10 bg-surface-light">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      width={1376}
                      height={768}
                      sizes="(max-width: 1023px) 100vw, 33vw"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption>
                    <div className="font-heading text-base font-medium text-charcoal">
                      {item.title}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-muted-light">{item.caption}</div>
                  </figcaption>
                </figure>
              </StaggerCard>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 5. Infrastructure components — Interactive 3D Orbit Viewer with hotspots (PRD §7.2 #5) */}
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-pod-accent">{pod.orbitSection.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-white sm:text-4xl">
                {pod.orbitSection.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-sm leading-relaxed text-muted-dark sm:text-base">
                {pod.orbitSection.description}
              </p>
            </MaskedReveal>
          </div>

          <PodOrbitViewer
            posterSrc={pod.orbitSection.posterSrc}
            posterAlt={pod.orbitSection.posterAlt}
            conceptCaption={pod.conceptCaption}
            hasCustomGlb={hasCustomGlb}
          />
        </div>
      </section>

      {/* 6. Healthcare equipment (PRD §7.2 #6) */}
      <section id="pod-hardware" className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">{pod.equipmentSection.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                {pod.equipmentSection.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-base text-muted-light">{pod.equipmentSection.description}</p>
            </MaskedReveal>
          </div>

          <StaggerGroup className="mt-10 grid gap-8 md:grid-cols-2">
            {pod.equipmentSection.hardwarePhotos.map((photo, idx) => (
              <StaggerCard key={photo.title} index={idx}>
                <figure className="group space-y-3">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl border border-charcoal/10 bg-offwhite">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      width={1376}
                      height={768}
                      sizes="(max-width: 767px) 100vw, 50vw"
                      className="h-full w-full object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                    />
                  </div>
                  <figcaption>
                    <div className="font-heading text-base font-medium text-charcoal">
                      {photo.title}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-light">{photo.caption}</div>
                  </figcaption>
                </figure>
              </StaggerCard>
            ))}
          </StaggerGroup>

          <StaggerGroup className="mt-10">
            {pod.equipmentSection.items.map((item, idx) => (
              <LedgerItem key={item.zone} index={idx} className="grid gap-3 py-4 sm:grid-cols-12 sm:items-center">
                <div className="font-heading text-sm font-medium text-charcoal sm:col-span-3">
                  {item.zone}
                </div>
                <div className="text-sm text-muted-light sm:col-span-5">{item.equipment}</div>
                <div className="sm:col-span-4 sm:text-right">
                  {item.status.toLowerCase().includes('pending') || item.status.includes('OWNER TO SUPPLY') ? (
                    <PlaceholderBadge label={item.status} />
                  ) : (
                    <span className="font-mono text-xs text-charcoal">{item.status}</span>
                  )}
                </div>
              </LedgerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 7. Digital consultation workflow (PRD §7.2 #7) */}
      <section id="pod-workflow" className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <MaskedReveal>
                <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">
                  {pod.workflowSection.eyebrow}
                </p>
              </MaskedReveal>
              <MaskedReveal delay={0.07}>
                <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                  {pod.workflowSection.heading}
                </h2>
              </MaskedReveal>
              <MaskedReveal delay={0.14} variant="intro">
                <p className="mt-3 text-sm leading-relaxed text-muted-light sm:text-base">
                  {pod.workflowSection.description}
                </p>
              </MaskedReveal>
              <StaggerGroup className="mt-8">
                {pod.workflowSection.steps.map((s, idx) => (
                  <LedgerItem key={s.step} index={idx} className="py-4">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs tabular-nums text-pod-accent-text">
                        {s.step}
                      </span>
                      <h3 className="font-heading text-base font-medium text-charcoal">
                        {s.title}
                      </h3>
                    </div>
                    <p className="mt-1 pl-7 text-sm text-muted-light">{s.detail}</p>
                  </LedgerItem>
                ))}
              </StaggerGroup>
            </div>

            <RevealBlock className="lg:col-span-7">
              <PodWorkflowMockups />
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* 8. Hybrid AI and edge computing (PRD §7.2 #8) */}
      <section className="relative overflow-hidden bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-pod-accent">{pod.edgeAiSection.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-white sm:text-4xl">
                {pod.edgeAiSection.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-4 text-base leading-relaxed text-muted-dark">
                {pod.edgeAiSection.description}
              </p>
            </MaskedReveal>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-navy-deep">
              <Image
                src={pod.edgeAiSection.visualSrc}
                alt={pod.edgeAiSection.visualAlt}
                width={1376}
                height={768}
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealRule tone="dark" />
          <div className="flex flex-wrap gap-6 pt-6 text-sm">
            <Link href="/qura/connect" className="font-heading font-medium text-pod-accent hover:text-white">
              Pair with QurA-Connect clinical SaaS →
            </Link>
            <Link href="/technology" className="font-heading font-medium text-pod-accent hover:text-white">
              Explore Hybrid AI &amp; edge architecture →
            </Link>
            <Link href="/labs/iot-aiot-product-development" className="font-heading font-medium text-pod-accent hover:text-white">
              Thynx Labs hardware engineering →
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Connectivity architecture (PRD §7.2 #9) */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">
                {pod.connectivitySection.eyebrow}
              </p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                {pod.connectivitySection.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-base text-muted-light">
                {pod.connectivitySection.description}
              </p>
            </MaskedReveal>
          </div>
          <StaggerGroup className="lg:col-span-7">
            {pod.connectivitySection.layers.map((l, idx) => (
              <LedgerItem key={l.layer} index={idx} className="grid gap-3 py-4 sm:grid-cols-12">
                <div className="font-heading text-sm font-medium text-charcoal sm:col-span-4">
                  {l.layer}
                </div>
                <div className="text-sm text-muted-light sm:col-span-8">{l.detail}</div>
              </LedgerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 10. Deployment scenarios (PRD §7.2 #10) */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MaskedReveal>
            <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">
              {pod.deploymentScenarios.eyebrow}
            </p>
          </MaskedReveal>
          <MaskedReveal delay={0.07}>
            <h2 className="mt-2 max-w-2xl font-heading text-3xl font-medium text-charcoal">
              {pod.deploymentScenarios.heading}
            </h2>
          </MaskedReveal>
          <StaggerGroup className="mt-8">
            {pod.deploymentScenarios.scenarios.map((s, idx) => (
              <LedgerItem key={s.title} index={idx} className="grid gap-3 py-5 sm:grid-cols-12 sm:items-center">
                <h3 className="font-heading text-base font-medium text-charcoal sm:col-span-5">
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-light sm:col-span-7">{s.detail}</p>
              </LedgerItem>
            ))}
          </StaggerGroup>
          <div className="mt-8 flex flex-wrap gap-6 text-sm">
            <Link href="/qura/move" className="font-heading font-medium text-pod-accent-text hover:text-charcoal">
              Mobile outreach unit: QurA-I Move clinical van →
            </Link>
            <Link href="/qura/connect" className="font-heading font-medium text-pod-accent-text hover:text-charcoal">
              Clinical SaaS: QurA-Connect ecosystem →
            </Link>
          </div>
        </div>
      </section>

      {/* 11. Technical specifications & disabled brochure slot (PRD §7.2 #11) */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <MaskedReveal>
                <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">
                  {pod.specificationsSection.eyebrow}
                </p>
              </MaskedReveal>
              <MaskedReveal delay={0.07}>
                <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                  {pod.specificationsSection.heading}
                </h2>
              </MaskedReveal>
              <MaskedReveal delay={0.14} variant="intro">
                <p className="mt-3 text-sm text-muted-light sm:text-base">
                  {pod.specificationsSection.description}
                </p>
              </MaskedReveal>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                disabled={!pod.specificationsSection.brochure.available}
                data-testid="brochure-download-btn"
                title={pod.specificationsSection.brochure.unavailableNote}
                className="inline-flex h-11 cursor-not-allowed items-center gap-2 rounded-lg border border-charcoal/15 bg-offwhite px-4 font-heading text-sm font-medium text-muted-light opacity-75"
              >
                <Download strokeWidth={1.5} className="h-4 w-4" />
                <span>{pod.specificationsSection.brochure.label}</span>
              </button>
              <p className="mt-1.5 font-mono text-[11px] text-muted-light">
                {pod.specificationsSection.brochure.unavailableNote}
              </p>
            </div>
          </div>

          <div className="mt-8 overflow-x-auto">
            <table
              data-testid="pod-specs-table"
              className="w-full border-collapse text-left text-sm"
            >
              <thead>
                <tr className="border-b border-charcoal/15 font-mono text-xs text-muted-light">
                  <th className="py-3 pr-4 font-normal">Specification parameter</th>
                  <th className="py-3 pl-4 font-normal text-right">Confirmed value</th>
                </tr>
              </thead>
              <StaggerTableBody className="divide-y divide-charcoal/[0.08]">
                {pod.specificationsSection.rows.map((row, idx) => (
                  <StaggerTableRow key={row.parameter} index={idx}>
                    <td className="py-3.5 pr-4 font-medium text-charcoal">{row.parameter}</td>
                    <td className="py-3.5 pl-4 text-right">
                      {row.value.toLowerCase().includes('pending') || row.value.includes('OWNER TO SUPPLY') ? (
                        <PlaceholderBadge label={row.value} />
                      ) : (
                        <span className="font-mono text-xs text-charcoal">{row.value}</span>
                      )}
                    </td>
                  </StaggerTableRow>
                ))}
              </StaggerTableBody>
            </table>
          </div>
        </div>
      </section>

      {/* 12. Government and institutional applications (PRD §7.2 #12) */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">
                {pod.institutionalSection.eyebrow}
              </p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
                {pod.institutionalSection.heading}
              </h2>
            </MaskedReveal>
          </div>
          <div className="lg:col-span-7">
            <MaskedReveal delay={0.12} variant="intro">
              <p className="text-base text-muted-light">{pod.institutionalSection.description}</p>
            </MaskedReveal>
            <StaggerGroup as="ul" className="mt-6">
              {pod.institutionalSection.points.map((pt, idx) => (
                <LedgerItem key={pt} as="li" index={idx} className="py-3 text-sm text-charcoal">
                  {pt}
                </LedgerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* 13. Deployment enquiry section (PRD §7.2 #13) */}
      <section id="deployment-enquiry" className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <MaskedReveal>
              <p className="font-heading text-xs font-medium tracking-wide text-pod-accent">{pod.enquirySection.eyebrow}</p>
            </MaskedReveal>
            <MaskedReveal delay={0.07}>
              <h2 className="mt-2 font-heading text-3xl font-medium text-white sm:text-4xl">
                {pod.enquirySection.heading}
              </h2>
            </MaskedReveal>
            <MaskedReveal delay={0.14} variant="intro">
              <p className="mt-3 text-base text-muted-dark">{pod.enquirySection.description}</p>
            </MaskedReveal>
            <p className="mt-4 font-mono text-xs text-muted-dark">
              {pod.enquirySection.privacyNote} · {site.company.legalName}
            </p>
          </div>
          <div className="lg:col-span-7">
            <ProductEnquiryForm track="qura-pod" forms={forms} />
          </div>
        </div>
      </section>
    </article>
  );
}

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getFormsContent, getQuraParentContent } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { EditorialHero } from '@/components/ui/EditorialHero';
import { RevealBlock } from '@/components/ui/MotionPrimitives';
import { ProductEnquiryForm } from '@/components/forms/ProductEnquiryForm';

export async function generateMetadata(): Promise<Metadata> {
  const data = getQuraParentContent();
  return buildPageMetadata({
    title: data.seo.title,
    description: data.seo.description,
    path: '/qura',
    ogImage: '/images/generated/qura-platform-hero.webp',
    siteName: 'QurA-I',
  });
}

/**
 * QurA-I Parent Product Landing Page — all 12 sections per PRD §7.1.
 */
export default function QuraParentPage() {
  const data = getQuraParentContent();
  const forms = getFormsContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-qura"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'QurA-I', path: '/qura' },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/qura#webpage`,
              url: `${baseUrl}/qura`,
              name: data.seo.title,
              description: data.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              about: { '@id': `${baseUrl}/qura#product` },
            },
            {
              '@type': 'Product',
              '@id': `${baseUrl}/qura#product`,
              name: 'QurA-I',
              description: data.seo.description,
              url: `${baseUrl}/qura`,
              image: [
                `${baseUrl}/images/generated/qura-platform-hero.webp`,
                `${baseUrl}/images/generated/pod-hero-twilight.webp`,
                `${baseUrl}/images/product/qura-monitor-ui.webp`,
              ],
              brand: { '@type': 'Brand', name: 'QurA-I' },
              manufacturer: { '@id': getOrganizationId() },
              category: 'Healthcare Infrastructure & Clinical Technology Platform',
              isRelatedTo: [
                { '@id': `${baseUrl}/qura/pod#product` },
                { '@id': `${baseUrl}/qura/move#product` },
                { '@id': `${baseUrl}/qura/connect#software` },
              ],
            },
          ],
        }}
      />
      {/* 1. Hero and product introduction */}
      <EditorialHero
        variant="dark"
        visualSrc="/images/generated/qura-platform-hero.webp"
        visualAlt="QurA-I modular healthcare pod, edge telemetry box, and bedside clinical vital display"
        topSlot={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Image
              src="/images/logos/qura-white.webp"
              alt="QurA-I — Engineering Intelligent Solutions official logo"
              width={210}
              height={58}
              className="h-9 w-auto object-contain"
            />
            <span className="font-heading text-xs font-medium tracking-wide text-pod-accent">{data.hero.eyebrow}</span>
          </div>
        }
        eyebrow="QurA-I Healthcare Platform"
        heading={data.hero.heading}
        description={data.hero.description}
        actions={
          <>
            <Link
              href={data.hero.primaryCta.href}
              className="group inline-flex h-12 items-center gap-2 rounded-lg bg-offwhite px-5 font-heading text-sm font-medium text-navy transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.98]"
            >
              <span>{data.hero.primaryCta.label}</span>
              <ArrowRight strokeWidth={1.5} className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href={data.hero.secondaryCta.href}
              className="inline-flex h-12 items-center rounded-lg border border-white/15 bg-navy-elevated/50 px-5 font-heading text-sm font-medium text-white transition-colors duration-150 hover:border-pod-accent"
            >
              {data.hero.secondaryCta.label}
            </Link>
          </>
        }
      />

      {/* 2. Healthcare challenges addressed */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-heading text-xs font-medium tracking-wide text-electric">{data.challenges.eyebrow}</p>
          <h2 className="mt-2 max-w-2xl font-heading text-3xl font-medium text-charcoal">
            {data.challenges.heading}
          </h2>
          <div className="mt-8 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
            {data.challenges.items.map((item, idx) => (
              <div key={item.title} className="grid gap-3 py-5 sm:grid-cols-12">
                <div className="flex items-baseline gap-3 sm:col-span-5">
                  <span className="font-mono text-xs tabular-nums text-electric">
                    0{idx + 1}
                  </span>
                  <h3 className="font-heading text-base font-medium text-charcoal">{item.title}</h3>
                </div>
                <p className="text-sm text-muted-light sm:col-span-7">{item.detail}</p>
              </div>
            ))}
          </div>
        </RevealBlock>
      </section>

      {/* 3. QurA-I solution architecture */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <RevealBlock className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-heading text-xs font-medium tracking-wide text-electric">{data.architecture.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.architecture.heading}
            </h2>
            <p className="mt-3 text-base text-muted-light">{data.architecture.description}</p>
          </div>
          <div className="divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08] lg:col-span-7">
            {data.architecture.layers.map((layer) => (
              <div key={layer.layer} className="grid gap-2 py-4 sm:grid-cols-12">
                <div className="font-heading text-sm font-medium text-charcoal sm:col-span-4">
                  {layer.layer}
                </div>
                <div className="text-sm text-muted-light sm:col-span-8">{layer.role}</div>
              </div>
            ))}
          </div>
          <div className="border-t border-charcoal/[0.08] pt-8 lg:col-span-12">
            <h3 className="font-heading text-xl font-medium text-charcoal">
              What is QurA-I and how do QurA-Pod, QurA-I Move, and QurA-Connect work together?
            </h3>
            <p className="mt-2.5 max-w-4xl text-sm leading-relaxed text-muted-light sm:text-base">
              QurA-I is the unified healthcare technology architecture engineered by Thynx AI Private
              Limited to connect underserved clinical sites and multi-facility provider networks.
              Instead of deploying hardware and software from separate vendors, QurA-I integrates
              standardized container infrastructure (
              <Link href="/qura/pod" className="text-electric underline underline-offset-4 hover:text-charcoal">
                QurA-Pod
              </Link>
              ) and self-contained mobile outreach vans (
              <Link href="/qura/move" className="text-electric underline underline-offset-4 hover:text-charcoal">
                QurA-I Move
              </Link>
              ) with a non-disruptive clinical interoperability SaaS layer (
              <Link href="/qura/connect" className="text-electric underline underline-offset-4 hover:text-charcoal">
                QurA-Connect
              </Link>
              ). At the edge, local compute nodes buffer vital streams and run structured symptom
              triage workflows even during backhaul disruptions, synchronizing clean records to
              specialist consoles as connectivity permits.
            </p>
          </div>
        </RevealBlock>
      </section>

      {/* 4. QurA-Pod introduction */}
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-heading text-xs font-medium tracking-wide text-pod-accent">{data.podIntro.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-white">
              {data.podIntro.heading}
            </h2>
            <p className="mt-3 text-base text-muted-dark">{data.podIntro.summary}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={data.podIntro.cta.href}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-offwhite px-5 font-heading text-sm font-medium text-navy hover:bg-white"
              >
                <span>{data.podIntro.cta.label}</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </Link>
              <Link
                href="/qura/move"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-navy-elevated/50 px-5 font-heading text-sm font-medium text-white transition-colors duration-150 hover:border-pod-accent"
              >
                <span>Explore QurA-I Move</span>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-white/10">
              <Image
                src={data.podIntro.visualSrc}
                alt={data.podIntro.visualAlt}
                width={1376}
                height={768}
                sizes="(max-width: 1023px) 100vw, 58vw"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. QurA-Connect introduction */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-charcoal/10 shadow-sm">
              <Image
                src={data.connectIntro.visualSrc}
                alt={data.connectIntro.visualAlt}
                width={1400}
                height={788}
                sizes="(max-width: 1023px) 100vw, 58vw"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-5">
            <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">{data.connectIntro.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.connectIntro.heading}
            </h2>
            <p className="mt-3 text-base text-muted-light">{data.connectIntro.summary}</p>
            <div className="mt-6">
              <Link
                href={data.connectIntro.cta.href}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-connect-accent px-5 font-heading text-sm font-medium text-white hover:opacity-90"
              >
                <span>{data.connectIntro.cta.label}</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Hybrid AI capabilities */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="font-heading text-xs font-medium tracking-wide text-electric">{data.hybridAi.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.hybridAi.heading}
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-base leading-relaxed text-muted-light">{data.hybridAi.description}</p>
            <p className="mt-4 rounded-lg border border-charcoal/10 bg-surface-light px-4 py-2.5 font-mono text-xs text-muted-light">
              {data.hybridAi.note}
            </p>
          </div>
        </div>
      </section>

      {/* 7. Edge intelligence */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="font-heading text-xs font-medium tracking-wide text-pod-accent-text">{data.edgeIntelligence.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
              {data.edgeIntelligence.heading}
            </h2>
            <p className="mt-3 text-base text-muted-light">{data.edgeIntelligence.description}</p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] overflow-hidden rounded-xl border border-charcoal/10">
              <Image
                src={data.edgeIntelligence.visualSrc}
                alt={data.edgeIntelligence.visualAlt}
                width={1376}
                height={768}
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-7xl flex-wrap gap-6 border-t border-charcoal/[0.08] px-4 pt-6 text-sm sm:px-6 lg:px-8">
          <Link href="/technology" className="font-heading font-medium text-electric hover:text-charcoal">
            Explore full technology stack →
          </Link>
          <Link href="/labs" className="font-heading font-medium text-electric hover:text-charcoal">
            Hardware &amp; edge engineering by Thynx Labs →
          </Link>
          <Link href="/team" className="font-heading font-medium text-electric hover:text-charcoal">
            Meet our engineering leadership →
          </Link>
        </div>
      </section>

      {/* 8. Healthcare workflow capabilities */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-heading text-xs font-medium tracking-wide text-electric">{data.workflows.eyebrow}</p>
          <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
            {data.workflows.heading}
          </h2>
          <ol className="mt-8 grid gap-6 border-t border-charcoal/[0.08] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.workflows.steps.map((step, idx) => (
              <li key={step}>
                <span className="font-mono text-xs tabular-nums text-electric">0{idx + 1}</span>
                <p className="mt-2 text-sm font-medium text-charcoal">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 9. Deployment models */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-heading text-xs font-medium tracking-wide text-electric">{data.deploymentModels.eyebrow}</p>
          <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal">
            {data.deploymentModels.heading}
          </h2>
          <div className="mt-8 divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
            {data.deploymentModels.models.map((m) => (
              <div key={m.title} className="grid gap-3 py-5 sm:grid-cols-12">
                <h3 className="font-heading text-base font-medium text-charcoal sm:col-span-4">
                  {m.title}
                </h3>
                <p className="text-sm text-muted-light sm:col-span-8">{m.detail}</p>
              </div>
            ))}
          </div>
        </RevealBlock>
      </section>

      {/* 10. Institutional associations */}
      <section className="border-b border-charcoal/[0.08] bg-offwhite py-14">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-heading text-xs font-medium tracking-wide text-electric">{data.partnerships.eyebrow}</p>
            <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal">
              {data.partnerships.heading}
            </h2>
          </div>
          <p className="rounded-lg border border-charcoal/10 bg-surface-light px-4 py-2.5 font-mono text-xs text-charcoal">
            {data.partnerships.status}
          </p>
        </div>
      </section>

      {/* 11. Traction & development status */}
      <section className="border-b border-charcoal/[0.08] bg-surface-light py-14">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-heading text-xs font-medium tracking-wide text-electric">{data.caseStudies.eyebrow}</p>
            <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal">
              {data.caseStudies.heading}
            </h2>
          </div>
          <p className="rounded-lg border border-charcoal/10 bg-offwhite px-4 py-2.5 font-mono text-xs text-charcoal">
            {data.caseStudies.status}
          </p>
        </div>
      </section>

      {/* 12. Enquiry form */}
      <section id="qura-enquiry" className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-heading text-xs font-medium tracking-wide text-pod-accent">{data.enquiry.eyebrow}</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-white sm:text-4xl">
              {data.enquiry.heading}
            </h2>
            <p className="mt-3 text-base text-muted-dark">{data.enquiry.description}</p>
          </div>
          <div className="lg:col-span-7">
            <ProductEnquiryForm track="qura" forms={forms} />
          </div>
        </div>
      </section>
    </article>
  );
}

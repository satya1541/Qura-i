import type { Metadata } from 'next';
import Link from 'next/link';
import { getPagesContent, getSiteContent } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return { title: pages.contact.seo.title, description: pages.contact.seo.description };
}

export default function ContactPage() {
  const { contact } = getPagesContent();
  const { company } = getSiteContent();

  return (
    <article className="bg-offwhite text-charcoal">
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-pod-accent">{contact.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-medium text-white sm:text-5xl">
            {contact.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-dark sm:text-lg">
            {contact.description}
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-5">
            <h2 className="font-heading text-2xl font-medium text-charcoal">
              {company.legalName}
            </h2>
            <div className="space-y-2">
              <div>
                <PlaceholderBadge label={company.email} />
              </div>
              <div>
                <PlaceholderBadge label={company.phone} />
              </div>
              <div>
                <PlaceholderBadge label={company.address} />
              </div>
            </div>
          </div>

          <div className="divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08] lg:col-span-7">
            {[
              { label: 'Thynx Labs Engineering Enquiry', href: '/labs', note: '7-step project enquiry (Milestone 4)' },
              { label: 'QurA-Pod Deployment Enquiry', href: '/qura/pod', note: 'Container facility specification & rollout' },
              { label: 'QurA-Connect Partnership Enquiry', href: '/qura/connect', note: 'Healthcare SaaS & API integration' },
              { label: 'QurA-I Platform Enquiry', href: '/qura', note: 'General healthcare platform discussions' },
            ].map((track) => (
              <div key={track.label} className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-heading text-base font-medium text-charcoal">{track.label}</h3>
                  <p className="text-xs text-muted-light">{track.note}</p>
                </div>
                <Link href={track.href} className="font-mono text-xs text-electric">
                  Open track →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}

import type { Metadata } from 'next';
import { getPagesContent, getVerifiedRecognitions } from '@/lib/content';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return { title: pages.recognition.seo.title, description: pages.recognition.seo.description };
}

/**
 * Recognition page strictly renders items where verificationStatus === 'Verified' && publicDisplay === true.
 * Pending, Expired, and private items remain excluded from public display (Spec M3).
 */
export default function RecognitionPage() {
  const { recognition } = getPagesContent();
  const verified = getVerifiedRecognitions();

  return (
    <article className="bg-offwhite text-charcoal">
      <section className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-pod-accent">{recognition.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-medium text-white sm:text-5xl">
            {recognition.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-dark sm:text-lg">
            {recognition.description}
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {verified.length === 0 ? (
            <div
              data-testid="recognition-empty-state"
              className="rounded-2xl border border-charcoal/10 bg-surface-light p-8 sm:p-10"
            >
              <h2 className="font-heading text-2xl font-medium text-charcoal">
                {recognition.emptyStateTitle}
              </h2>
              <div className="mt-4">
                <PlaceholderBadge label={recognition.emptyStateBody} />
              </div>
            </div>
          ) : (
            <div className="divide-y divide-charcoal/[0.08] border-y border-charcoal/[0.08]">
              {verified.map((item) => (
                <div key={item.name} className="grid gap-4 py-5 sm:grid-cols-12">
                  <div className="font-heading text-base font-medium text-charcoal sm:col-span-4">
                    {item.name}
                  </div>
                  <div className="text-sm text-muted-light sm:col-span-4">{item.issuer}</div>
                  <div className="font-mono text-xs text-charcoal sm:col-span-4 sm:text-right">
                    {item.certificateNumber}
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="mt-8 border-t border-charcoal/[0.08] pt-6 text-xs leading-relaxed text-muted-light">
            {recognition.complianceNote}
          </p>
        </div>
      </section>
    </article>
  );
}

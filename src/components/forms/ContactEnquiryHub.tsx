'use client';

import { useState } from 'react';
import type { FormsContent, ServiceContent } from '@/lib/content';
import { LabsEnquiryForm } from './LabsEnquiryForm';
import { ProductEnquiryForm } from './ProductEnquiryForm';

type EnquiryTrack = 'labs' | 'qura-pod' | 'qura-move' | 'qura-connect' | 'qura';

interface ContactEnquiryHubProps {
  initialTrack?: EnquiryTrack;
  initialServiceSlug?: string;
  forms: FormsContent;
  services: ServiceContent[];
}

export function ContactEnquiryHub({
  initialTrack = 'labs',
  initialServiceSlug,
  forms,
  services,
}: ContactEnquiryHubProps) {
  const [activeTrack, setActiveTrack] = useState<EnquiryTrack>(initialTrack);

  const tabs: Array<{ id: EnquiryTrack; label: string }> = [
    { id: 'labs', label: 'Thynx Labs (7-step)' },
    { id: 'qura-pod', label: 'QurA-Pod' },
    { id: 'qura-move', label: 'QurA-I Move' },
    { id: 'qura-connect', label: 'QurA-Connect' },
    { id: 'qura', label: 'QurA-I Platform' },
  ];

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Enquiry form track"
        className="flex flex-wrap gap-2"
      >
        {tabs.map((tab) => {
          const selected = tab.id === activeTrack;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-track-tab={tab.id}
              onClick={() => setActiveTrack(tab.id)}
              className={`rounded-lg border px-4 py-2 font-heading text-sm font-medium transition-colors duration-150 ${
                selected
                  ? 'border-navy bg-navy text-white'
                  : 'border-charcoal/15 bg-surface-light text-muted-light hover:text-charcoal'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTrack === 'labs' ? (
        <LabsEnquiryForm
          forms={forms}
          services={services}
          defaultServiceSlug={initialServiceSlug}
        />
      ) : (
        <ProductEnquiryForm key={activeTrack} track={activeTrack} forms={forms} />
      )}
    </div>
  );
}

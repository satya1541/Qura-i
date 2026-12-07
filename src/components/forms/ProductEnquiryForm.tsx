'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { FormsContent } from '@/lib/content';
import { trackConversionEvent } from '@/lib/analytics';

type ProductTrack = 'qura' | 'qura-pod' | 'qura-move' | 'qura-connect';

interface ProductFormValues {
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  // QurA-I
  interestTrack?: string;
  facilityType?: string;
  region?: string;
  // QurA-Pod
  deploymentEnvironment?: string;
  powerCondition?: string;
  estimatedUnits?: string;
  targetRegion?: string;
  siteNotes?: string;
  // QurA-I Move
  deploymentScope?: string;
  powerConfiguration?: string;
  fleetSize?: string;
  routeNotes?: string;
  // QurA-Connect
  organizationType?: string;
  integrationGoal?: string;
  currentSoftwareStack?: string;
  siteCount?: string;
  notes?: string;
  privacyConsent: boolean;
  honeypot: string;
}

interface ProductEnquiryFormProps {
  track: ProductTrack;
  forms: FormsContent;
}

export function ProductEnquiryForm({ track, forms }: ProductEnquiryFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const startedAtRef = useRef(0);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    defaultValues: {
      fullName: '',
      organization: '',
      email: '',
      phone: '',
      interestTrack: forms.qura.tracks[0],
      facilityType: forms.qura.facilityTypes[0],
      region: '',
      deploymentEnvironment: forms.pod.deploymentEnvironments[0],
      powerCondition: forms.pod.powerConditions[0],
      estimatedUnits: forms.pod.unitRanges[0],
      targetRegion: '',
      siteNotes: '',
      deploymentScope: forms.move.deploymentScopes[0],
      powerConfiguration: forms.move.powerConfigurations[0],
      fleetSize: forms.move.fleetSizes[0],
      routeNotes: '',
      organizationType: forms.connect.organizationTypes[0],
      integrationGoal: forms.connect.integrationGoals[0],
      currentSoftwareStack: '',
      siteCount: '',
      notes: '',
      privacyConsent: false,
      honeypot: '',
    },
  });

  const endpointMap: Record<ProductTrack, string> = {
    qura: '/api/v1/enquiries/qura',
    'qura-pod': '/api/v1/enquiries/pod',
    'qura-move': '/api/v1/enquiries/move',
    'qura-connect': '/api/v1/enquiries/connect',
  };

  async function onSubmit(values: ProductFormValues) {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch(endpointMap[track], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          track,
          startedAtMs: startedAtRef.current > 0 ? startedAtRef.current : undefined,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        enquiryId?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.enquiryId) {
        setSubmitError(json.error ?? 'Failed to submit enquiry.');
        return;
      }
      setConfirmation(json.enquiryId);
      trackConversionEvent('thynx_enquiry_submitted', { track, enquiryId: json.enquiryId });
    } catch {
      setSubmitError('Network error while submitting enquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-charcoal/15 bg-surface-light px-3.5 py-2.5 text-sm text-charcoal focus:border-electric focus:outline-none';
  const labelClass = 'block font-heading text-xs font-medium text-charcoal';
  const errClass = 'mt-1 font-mono text-xs text-danger';

  if (confirmation) {
    return (
      <div
        data-testid={`${track}-confirmation`}
        className="rounded-2xl border border-charcoal/10 bg-surface-light p-8 text-center text-charcoal"
      >
        <CheckCircle2 strokeWidth={1.5} className="mx-auto h-9 w-9 text-electric" />
        <h3 className="mt-3 font-heading text-xl font-medium">Enquiry submitted</h3>
        <p className="mt-2 text-sm text-muted-light">
          Reference ID:{' '}
          <strong data-testid={`${track}-enquiry-id`} className="font-mono text-charcoal">
            {confirmation}
          </strong>
        </p>
      </div>
    );
  }

  return (
    <form
      data-testid={`${track}-enquiry-form`}
      onSubmit={(e) => handleSubmit(onSubmit)(e)}
      className="space-y-4 rounded-2xl border border-charcoal/10 bg-surface-light p-6 text-charcoal shadow-sm sm:p-8"
      noValidate
    >
      <div aria-hidden="true" className="hidden">
        <input tabIndex={-1} autoComplete="off" {...register('honeypot')} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${track}-name`} className={labelClass}>Full name *</label>
          <input id={`${track}-name`} {...register('fullName', { required: 'Full name is required' })} className={inputClass} />
          {errors.fullName && <p className={errClass}>{errors.fullName.message}</p>}
        </div>
        <div>
          <label htmlFor={`${track}-org`} className={labelClass}>Organization *</label>
          <input id={`${track}-org`} {...register('organization', { required: 'Organization is required' })} className={inputClass} />
          {errors.organization && <p className={errClass}>{errors.organization.message}</p>}
        </div>
        <div>
          <label htmlFor={`${track}-email`} className={labelClass}>Email *</label>
          <input id={`${track}-email`} type="email" {...register('email', { required: 'Valid email is required' })} className={inputClass} />
          {errors.email && <p className={errClass}>{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor={`${track}-phone`} className={labelClass}>Phone *</label>
          <input id={`${track}-phone`} type="tel" {...register('phone', { required: 'Phone is required' })} className={inputClass} />
          {errors.phone && <p className={errClass}>{errors.phone.message}</p>}
        </div>
      </div>

      {track === 'qura' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="qura-interest" className={labelClass}>Platform scope *</label>
            <select id="qura-interest" {...register('interestTrack')} className={inputClass}>
              {forms.qura.tracks.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="qura-facility" className={labelClass}>Organization category *</label>
            <select id="qura-facility" {...register('facilityType')} className={inputClass}>
              {forms.qura.facilityTypes.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="qura-region" className={labelClass}>Target region *</label>
            <input id="qura-region" {...register('region', { required: 'Target region is required' })} className={inputClass} />
            {errors.region && <p className={errClass}>{errors.region.message}</p>}
          </div>
          <div>
            <label htmlFor="qura-notes" className={labelClass}>Requirements summary *</label>
            <input id="qura-notes" {...register('notes', { required: 'Requirements summary is required' })} className={inputClass} />
            {errors.notes && <p className={errClass}>{errors.notes.message}</p>}
          </div>
        </div>
      )}

      {track === 'qura-pod' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pod-env" className={labelClass}>Deployment environment *</label>
            <select id="pod-env" {...register('deploymentEnvironment')} className={inputClass}>
              {forms.pod.deploymentEnvironments.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pod-power" className={labelClass}>Site power availability *</label>
            <select id="pod-power" {...register('powerCondition')} className={inputClass}>
              {forms.pod.powerConditions.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pod-units" className={labelClass}>Estimated units *</label>
            <select id="pod-units" {...register('estimatedUnits')} className={inputClass}>
              {forms.pod.unitRanges.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pod-region" className={labelClass}>Target site / district *</label>
            <input id="pod-region" {...register('targetRegion', { required: 'Target region is required' })} className={inputClass} />
            {errors.targetRegion && <p className={errClass}>{errors.targetRegion.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="pod-notes" className={labelClass}>Site &amp; infrastructure notes *</label>
            <textarea id="pod-notes" rows={2} {...register('siteNotes', { required: 'Site notes are required' })} className={inputClass} />
            {errors.siteNotes && <p className={errClass}>{errors.siteNotes.message}</p>}
          </div>
        </div>
      )}

      {track === 'qura-move' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="move-scope" className={labelClass}>Mobile outreach scope *</label>
            <select id="move-scope" {...register('deploymentScope')} className={inputClass}>
              {forms.move.deploymentScopes.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="move-power" className={labelClass}>Vehicle power setup *</label>
            <select id="move-power" {...register('powerConfiguration')} className={inputClass}>
              {forms.move.powerConfigurations.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="move-fleet" className={labelClass}>Estimated fleet units *</label>
            <select id="move-fleet" {...register('fleetSize')} className={inputClass}>
              {forms.move.fleetSizes.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="move-region" className={labelClass}>Target district / route *</label>
            <input id="move-region" {...register('targetRegion', { required: 'Target region is required' })} className={inputClass} />
            {errors.targetRegion && <p className={errClass}>{errors.targetRegion.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="move-notes" className={labelClass}>Outreach route &amp; clinical bay notes *</label>
            <textarea id="move-notes" rows={2} {...register('routeNotes', { required: 'Outreach route & clinical notes are required' })} className={inputClass} />
            {errors.routeNotes && <p className={errClass}>{errors.routeNotes.message}</p>}
          </div>
        </div>
      )}

      {track === 'qura-connect' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="conn-orgtype" className={labelClass}>Provider type *</label>
            <select id="conn-orgtype" {...register('organizationType')} className={inputClass}>
              {forms.connect.organizationTypes.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="conn-goal" className={labelClass}>Integration goal *</label>
            <select id="conn-goal" {...register('integrationGoal')} className={inputClass}>
              {forms.connect.integrationGoals.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="conn-stack" className={labelClass}>Existing system category *</label>
            <input id="conn-stack" {...register('currentSoftwareStack', { required: 'System category is required' })} className={inputClass} />
            {errors.currentSoftwareStack && <p className={errClass}>{errors.currentSoftwareStack.message}</p>}
          </div>
          <div>
            <label htmlFor="conn-sites" className={labelClass}>Estimated facility count *</label>
            <input id="conn-sites" {...register('siteCount', { required: 'Site count is required' })} className={inputClass} />
            {errors.siteCount && <p className={errClass}>{errors.siteCount.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="conn-notes" className={labelClass}>Integration scope notes *</label>
            <textarea id="conn-notes" rows={2} {...register('notes', { required: 'Scope notes are required' })} className={inputClass} />
            {errors.notes && <p className={errClass}>{errors.notes.message}</p>}
          </div>
        </div>
      )}

      <label className="flex items-start gap-3 rounded-lg border border-charcoal/10 bg-offwhite p-3.5 text-xs text-charcoal">
        <input
          type="checkbox"
          {...register('privacyConsent', { required: 'Privacy consent is mandatory' })}
          className="mt-0.5 h-4 w-4 rounded border-charcoal/30"
        />
        <span>
          {forms.privacyNotice}{' '}
          <Link href="/privacy" className="font-medium underline underline-offset-2 hover:text-electric">
            View Privacy Policy
          </Link>
        </span>
      </label>
      {errors.privacyConsent && <p className={errClass}>{errors.privacyConsent.message}</p>}

      {submitError && (
        <p data-testid={`${track}-error`} className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        data-testid={`${track}-submit-btn`}
        className="inline-flex h-11 items-center gap-2 rounded-lg bg-navy px-6 font-heading text-sm font-medium text-white hover:bg-electric disabled:opacity-60"
      >
        <span>{submitting ? 'Submitting...' : 'Submit enquiry'}</span>
        <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
      </button>
    </form>
  );
}

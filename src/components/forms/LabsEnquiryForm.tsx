'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowLeft, ArrowRight, CheckCircle2, FileUp, Trash2 } from 'lucide-react';
import type { FormsContent, ServiceContent } from '@/lib/content';
import { trackConversionEvent } from '@/lib/analytics';

interface LabsFormValues {
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  country: string;
  designation: string;
  projectTitle: string;
  serviceCategory: string;
  projectDescription: string;
  technicalRequirements: string;
  existingHardwareSoftware: string;
  expectedOutcome: string;
  projectStage: string;
  budgetRange: string;
  timeline: string;
  ndaRequired: 'Yes' | 'No';
  preferredCommunication: string;
  additionalComments: string;
  privacyConsent: boolean;
  honeypot: string;
}

interface LabsEnquiryFormProps {
  forms: FormsContent;
  services: ServiceContent[];
  defaultServiceSlug?: string;
}

export function LabsEnquiryForm({
  forms,
  services,
  defaultServiceSlug,
}: LabsEnquiryFormProps) {
  const defaultService =
    services.find((s) => s.slug === defaultServiceSlug)?.title ?? services[0]?.title ?? '';

  const [step, setStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    enquiryId: string;
    createdAt: string;
  } | null>(null);
  const startedAtRef = useRef<number>(0);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const {
    register,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<LabsFormValues>({
    defaultValues: {
      fullName: '',
      organization: '',
      email: '',
      phone: '',
      country: 'India',
      designation: '',
      projectTitle: '',
      serviceCategory: defaultService,
      projectDescription: '',
      technicalRequirements: '',
      existingHardwareSoftware: '',
      expectedOutcome: '',
      projectStage: forms.labs.projectStages[0] ?? 'Idea / Concept',
      budgetRange: forms.labs.budgetOptions[0] ?? 'Consultation required',
      timeline: forms.labs.timelineOptions[0] ?? '1–3 months',
      ndaRequired: 'No',
      preferredCommunication: forms.labs.communicationMethods[0] ?? 'Email',
      additionalComments: '',
      privacyConsent: false,
      honeypot: '',
    },
  });

  const stepFields: Record<number, Array<keyof LabsFormValues>> = {
    1: ['fullName', 'organization', 'email', 'phone', 'country', 'designation'],
    2: [
      'projectTitle',
      'serviceCategory',
      'projectDescription',
      'technicalRequirements',
      'expectedOutcome',
    ],
    3: ['projectStage'],
    4: ['budgetRange', 'timeline'],
    5: [],
    6: ['ndaRequired', 'preferredCommunication', 'privacyConsent'],
  };

  async function goNext() {
    setSubmitError(null);
    const fields = stepFields[step] ?? [];
    const valid = fields.length === 0 ? true : await trigger(fields);
    if (!valid) return;
    setStep((prev) => Math.min(6, prev + 1));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError(null);
    const chosen = Array.from(e.target.files ?? []);
    const maxBytes = forms.upload.maxFileSizeMb * 1024 * 1024;
    const validFiles: File[] = [];

    for (const file of chosen) {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.zip')) {
        setFileError(forms.upload.zipNotice);
        continue;
      }
      const hasValidExt = forms.upload.allowedExtensions.some((ext) => lower.endsWith(ext));
      if (!hasValidExt) {
        setFileError(
          `Unsupported file "${file.name}". Allowed: ${forms.upload.allowedExtensions.join(', ')}`,
        );
        continue;
      }
      if (file.size > maxBytes) {
        setFileError(`"${file.name}" exceeds ${forms.upload.maxFileSizeMb} MB.`);
        continue;
      }
      validFiles.push(file);
    }

    setFiles((prev) => [...prev, ...validFiles]);
    e.target.value = '';
  }

  async function onSubmit(values: LabsFormValues) {
    setSubmitError(null);
    if (!values.privacyConsent) {
      setSubmitError('Privacy consent is mandatory before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append(
        'payload',
        JSON.stringify({
          ...values,
          track: 'labs',
          startedAtMs: startedAtRef.current > 0 ? startedAtRef.current : undefined,
        }),
      );
      for (const f of files) {
        formData.append('files', f);
      }

      const res = await fetch('/api/v1/enquiries/labs', {
        method: 'POST',
        body: formData,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        enquiryId?: string;
        createdAt?: string;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.enquiryId) {
        setSubmitError(json.error ?? 'Failed to submit enquiry.');
        return;
      }

      setConfirmation({ enquiryId: json.enquiryId, createdAt: json.createdAt ?? '' });
      setStep(7);
      trackConversionEvent('thynx_enquiry_submitted', {
        track: 'labs',
        enquiryId: json.enquiryId,
        serviceCategory: values.serviceCategory,
      });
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

  return (
    <div
      data-testid="labs-7step-form"
      className="rounded-2xl border border-charcoal/10 bg-surface-light p-6 shadow-sm sm:p-8"
    >
      {/* 7-step progress indicator */}
      <div className="border-b border-charcoal/[0.08] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-electric">
            Thynx Labs Consultation · Step {step} of 7
          </span>
          <span className="font-mono text-xs text-muted-light">
            {forms.labs.steps.find((s) => s.step === step)?.title}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1.5" aria-hidden="true">
          {forms.labs.steps.map((s) => (
            <div
              key={s.step}
              className={`h-1.5 rounded-full transition-colors duration-200 ${
                s.step <= step ? 'bg-electric' : 'bg-charcoal/10'
              }`}
            />
          ))}
        </div>
      </div>

      {step === 7 && confirmation ? (
        <div data-testid="labs-confirmation" className="py-10 text-center">
          <CheckCircle2 strokeWidth={1.5} className="mx-auto h-10 w-10 text-electric" />
          <h3 className="mt-4 font-heading text-2xl font-medium text-charcoal">
            Consultation enquiry recorded
          </h3>
          <p className="mt-2 text-sm text-muted-light">
            Reference ID:{' '}
            <strong data-testid="labs-enquiry-id" className="font-mono text-charcoal">
              {confirmation.enquiryId}
            </strong>
          </p>
          <p className="mt-2 text-xs text-muted-light">
            Confirmation and internal notification messages have been dispatched.
          </p>
          <button
            type="button"
            onClick={() => {
              setConfirmation(null);
              setFiles([]);
              setStep(1);
            }}
            className="mt-6 rounded-lg border border-charcoal/15 px-4 py-2 text-xs font-medium text-charcoal hover:border-electric"
          >
            Submit another enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={(e) => handleSubmit(onSubmit)(e)} className="mt-6 space-y-6" noValidate>
          {/* Honeypot field hidden from screen readers and keyboard users */}
          <div aria-hidden="true" className="hidden">
            <label htmlFor="labs-honeypot">Website</label>
            <input id="labs-honeypot" tabIndex={-1} autoComplete="off" {...register('honeypot')} />
          </div>

          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="labs-fullName" className={labelClass}>Full name *</label>
                <input id="labs-fullName" {...register('fullName', { required: 'Full name is required', minLength: { value: 2, message: 'Enter at least 2 characters' } })} className={inputClass} />
                {errors.fullName && <p className={errClass}>{errors.fullName.message}</p>}
              </div>
              <div>
                <label htmlFor="labs-org" className={labelClass}>Company / organization *</label>
                <input id="labs-org" {...register('organization', { required: 'Organization is required' })} className={inputClass} />
                {errors.organization && <p className={errClass}>{errors.organization.message}</p>}
              </div>
              <div>
                <label htmlFor="labs-email" className={labelClass}>Email address *</label>
                <input id="labs-email" type="email" {...register('email', { required: 'Valid email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' } })} className={inputClass} />
                {errors.email && <p className={errClass}>{errors.email.message}</p>}
              </div>
              <div>
                <label htmlFor="labs-phone" className={labelClass}>Phone number *</label>
                <input id="labs-phone" type="tel" {...register('phone', { required: 'Phone number is required', minLength: { value: 6, message: 'Enter a valid phone number' } })} className={inputClass} />
                {errors.phone && <p className={errClass}>{errors.phone.message}</p>}
              </div>
              <div>
                <label htmlFor="labs-country" className={labelClass}>Country *</label>
                <input id="labs-country" {...register('country', { required: 'Country is required' })} className={inputClass} />
                {errors.country && <p className={errClass}>{errors.country.message}</p>}
              </div>
              <div>
                <label htmlFor="labs-designation" className={labelClass}>Designation *</label>
                <input id="labs-designation" {...register('designation', { required: 'Designation is required' })} className={inputClass} />
                {errors.designation && <p className={errClass}>{errors.designation.message}</p>}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="labs-title" className={labelClass}>Project title *</label>
                  <input id="labs-title" {...register('projectTitle', { required: 'Project title is required', minLength: { value: 3, message: 'At least 3 characters' } })} className={inputClass} />
                  {errors.projectTitle && <p className={errClass}>{errors.projectTitle.message}</p>}
                </div>
                <div>
                  <label htmlFor="labs-service" className={labelClass}>Service category *</label>
                  <select id="labs-service" {...register('serviceCategory', { required: true })} className={inputClass}>
                    {services.map((s) => (
                      <option key={s.slug} value={s.title}>{s.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="labs-desc" className={labelClass}>Project description *</label>
                <textarea id="labs-desc" rows={3} {...register('projectDescription', { required: 'Description is required', minLength: { value: 10, message: 'Provide at least 10 characters' } })} className={inputClass} />
                {errors.projectDescription && <p className={errClass}>{errors.projectDescription.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="labs-tech" className={labelClass}>Technical requirements *</label>
                  <textarea id="labs-tech" rows={2} {...register('technicalRequirements', { required: 'Technical requirements are required', minLength: { value: 5, message: 'Provide technical parameters' } })} className={inputClass} />
                  {errors.technicalRequirements && <p className={errClass}>{errors.technicalRequirements.message}</p>}
                </div>
                <div>
                  <label htmlFor="labs-existing" className={labelClass}>Existing hardware / software</label>
                  <textarea id="labs-existing" rows={2} {...register('existingHardwareSoftware')} className={inputClass} />
                </div>
              </div>
              <div>
                <label htmlFor="labs-outcome" className={labelClass}>Expected project outcome *</label>
                <input id="labs-outcome" {...register('expectedOutcome', { required: 'Expected outcome is required', minLength: { value: 5, message: 'Provide expected outcome' } })} className={inputClass} />
                {errors.expectedOutcome && <p className={errClass}>{errors.expectedOutcome.message}</p>}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <label htmlFor="labs-stage" className={labelClass}>Current project stage *</label>
              <select id="labs-stage" {...register('projectStage', { required: true })} className={inputClass}>
                {forms.labs.projectStages.map((stage) => (
                  <option key={stage} value={stage}>{stage}</option>
                ))}
              </select>
            </div>
          )}

          {step === 4 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="labs-budget" className={labelClass}>Estimated budget *</label>
                <select id="labs-budget" {...register('budgetRange', { required: true })} className={inputClass}>
                  {forms.labs.budgetOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="labs-timeline" className={labelClass}>Target timeline *</label>
                <select id="labs-timeline" {...register('timeline', { required: true })} className={inputClass}>
                  {forms.labs.timelineOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <label htmlFor="labs-upload" className={labelClass}>
                Attach specifications or schematics (optional)
              </label>
              <p className="mt-1 text-xs text-muted-light">{forms.upload.zipNotice}</p>
              <label
                htmlFor="labs-upload"
                className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-charcoal/20 bg-offwhite px-4 py-8 text-sm text-muted-light hover:border-electric"
              >
                <FileUp strokeWidth={1.5} className="h-4 w-4 text-electric" />
                <span>Select PDF, JPG, PNG, DOC, or DOCX (max {forms.upload.maxFileSizeMb} MB)</span>
                <input
                  id="labs-upload"
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              {fileError && <p data-testid="labs-file-error" className={errClass}>{fileError}</p>}
              {files.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {files.map((f, idx) => (
                    <li
                      key={`${f.name}-${idx}`}
                      className="flex items-center justify-between rounded-lg border border-charcoal/10 bg-offwhite px-3 py-2 text-xs"
                    >
                      <span className="truncate font-mono text-charcoal">{f.name}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${f.name}`}
                        onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-muted-light hover:text-charcoal"
                      >
                        <Trash2 strokeWidth={1.5} className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="labs-nda" className={labelClass}>NDA required *</label>
                  <select id="labs-nda" {...register('ndaRequired')} className={inputClass}>
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="labs-comm" className={labelClass}>Preferred communication *</label>
                  <select id="labs-comm" {...register('preferredCommunication')} className={inputClass}>
                    {forms.labs.communicationMethods.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="labs-comments" className={labelClass}>Additional comments</label>
                <textarea id="labs-comments" rows={3} {...register('additionalComments')} className={inputClass} />
              </div>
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
            </div>
          )}

          {submitError && (
            <p data-testid="labs-submit-error" className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
              {submitError}
            </p>
          )}

          <div className="flex items-center justify-between border-t border-charcoal/[0.08] pt-5">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => Math.max(1, prev - 1))}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-charcoal/15 px-4 text-sm font-medium text-charcoal hover:border-charcoal"
              >
                <ArrowLeft strokeWidth={1.5} className="h-4 w-4" />
                <span>Previous</span>
              </button>
            ) : (
              <span />
            )}

            {step < 6 ? (
              <button
                type="button"
                data-testid="labs-next-btn"
                onClick={goNext}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy px-5 font-heading text-sm font-medium text-white hover:bg-electric"
              >
                <span>Continue</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                data-testid="labs-submit-btn"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-electric px-6 font-heading text-sm font-medium text-white hover:bg-electric-hover disabled:opacity-60"
              >
                <span>{submitting ? 'Submitting...' : 'Submit enquiry'}</span>
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

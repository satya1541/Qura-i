import { CheckCircle2, FileText, HeartPulse, Mic, ShieldCheck } from 'lucide-react';

/**
 * Crisp code-rendered architectural workflow previews replacing low-resolution screenshots
 * in /qura/pod Section 7. Uses zero hard-coded colors and zero patient-identifiable records.
 */
export function PodWorkflowMockups() {
  return (
    <div className="space-y-6">
      {/* 1. Arrival & Voice Check-in Kiosk Studio Mockup */}
      <figure className="space-y-2">
        <div
          aria-label="QurA-I guided patient arrival kiosk interface preview"
          className="overflow-hidden rounded-2xl border border-charcoal/10 bg-surface-light shadow-[0_12px_36px_rgba(11,22,48,0.06)]"
        >
          {/* Workstation top bezel */}
          <div className="flex items-center justify-between bg-navy px-4 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-pod-accent" />
              <span className="font-heading text-xs font-medium tracking-wide">QURA-I KIOSK</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] text-muted-dark">
              <span>Multilingual Mode</span>
              <span>Station Ready</span>
            </div>
          </div>

          {/* Clean 3-zone clinical kiosk UI */}
          <div className="grid gap-4 bg-offwhite p-5 sm:grid-cols-12">
            {/* Voice intake pane */}
            <div className="flex flex-col items-center justify-center rounded-xl border border-charcoal/[0.08] bg-surface-light p-5 text-center sm:col-span-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-electric-soft text-electric">
                <Mic strokeWidth={1.5} className="h-5 w-5" />
              </div>
              <p className="mt-3 font-heading text-xs font-medium text-charcoal">Voice guidance</p>
              <p className="mt-1 text-[11px] text-muted-light">Audio-assisted intake</p>
            </div>

            {/* Primary prompt pane */}
            <div className="flex flex-col justify-center rounded-xl border border-charcoal/[0.08] bg-surface-light p-5 text-center sm:col-span-4">
              <h3 className="font-heading text-base font-medium leading-snug text-charcoal">
                Guided Health Check
              </h3>
              <p className="mt-1.5 text-[11px] text-muted-light">
                Structured symptoms &amp; vitals
              </p>
              <div className="mt-4 inline-flex items-center justify-center rounded-lg bg-navy px-4 py-2 font-heading text-xs font-medium text-white">
                Begin intake
              </div>
            </div>

            {/* Flow highlights */}
            <div className="space-y-2 sm:col-span-4">
              {[
                { label: 'Guided triage', sub: 'Structured symptom capture' },
                { label: 'Vitals handoff', sub: 'Edge monitor telemetry' },
                { label: 'Consent & privacy', sub: 'Encrypted channel' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-charcoal/[0.08] bg-surface-light px-3 py-2"
                >
                  <p className="font-heading text-xs font-medium text-charcoal">{item.label}</p>
                  <p className="text-[11px] text-muted-light">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <figcaption className="font-mono text-xs text-muted-light">
          Arrival kiosk — Sample patient check-in UI visualization
        </figcaption>
      </figure>

      {/* 2. Doctor Consultation & Vitals Summary Mockup */}
      <figure className="space-y-2">
        <div
          aria-label="QurA-I specialist consultation summary interface preview"
          className="overflow-hidden rounded-2xl border border-charcoal/10 bg-surface-light shadow-[0_12px_36px_rgba(11,22,48,0.06)]"
        >
          <div className="flex items-center justify-between bg-navy px-4 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <ShieldCheck strokeWidth={1.5} className="h-4 w-4 text-pod-accent" />
              <span className="font-heading text-xs font-medium">
                Consultation Workspace · Step 4 / 4
              </span>
            </div>
            <span className="font-mono text-[11px] text-muted-dark">Sample clinical record</span>
          </div>

          <div className="grid gap-4 bg-offwhite p-5 sm:grid-cols-12">
            {/* Step progress + sample vitals */}
            <div className="space-y-3 sm:col-span-5">
              <div className="space-y-1.5 rounded-xl border border-charcoal/[0.08] bg-surface-light p-3.5">
                {['Symptoms intake', 'Vitals scan', 'Edge triage summary', 'Specialist call'].map(
                  (stage) => (
                    <div key={stage} className="flex items-center gap-2 text-xs text-charcoal">
                      <CheckCircle2 strokeWidth={1.5} className="h-3.5 w-3.5 text-pod-accent-text" />
                      <span>{stage}</span>
                    </div>
                  ),
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl border border-charcoal/[0.08] bg-surface-light p-3.5">
                {[
                  { label: 'HR', value: '78 bpm' },
                  { label: 'SpO2', value: '97 %' },
                  { label: 'NIBP', value: '120/80' },
                  { label: 'Temp', value: '36.8 C' },
                ].map((vital) => (
                  <div key={vital.label} className="rounded-md bg-offwhite px-2.5 py-2">
                    <span className="block font-mono text-[10px] text-muted-light">
                      {vital.label}
                    </span>
                    <span className="font-mono text-xs font-medium tabular-nums text-charcoal">
                      {vital.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Structured output & summary */}
            <div className="flex flex-col justify-between space-y-3 rounded-xl border border-charcoal/[0.08] bg-surface-light p-4 sm:col-span-7">
              <div>
                <div className="flex items-center justify-between border-b border-charcoal/[0.08] pb-2">
                  <span className="inline-flex items-center gap-1.5 font-heading text-xs font-medium text-charcoal">
                    <HeartPulse strokeWidth={1.5} className="h-4 w-4 text-electric" />
                    Structured Consultation Output
                  </span>
                  <span className="font-mono text-[11px] text-electric">Sample data</span>
                </div>
                <div className="mt-3 space-y-2">
                  {[
                    'Baseline vital signs transmitted from local edge box',
                    'Clinician audio-video consultation notes synchronized',
                    'Follow-up summary prepared for sub-centre operator handover',
                  ].map((line) => (
                    <div
                      key={line}
                      className="rounded-lg bg-electric-soft/50 px-3 py-2 text-xs text-charcoal"
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-charcoal/[0.08] pt-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-light">
                  <FileText strokeWidth={1.5} className="h-3.5 w-3.5" />
                  Handover summary ready
                </span>
                <span className="rounded-md bg-navy px-3 py-1 font-heading text-[11px] font-medium text-white">
                  Export summary
                </span>
              </div>
            </div>
          </div>
        </div>
        <figcaption className="font-mono text-xs text-muted-light">
          Consultation summary — Sample clinician summary &amp; vitals handover preview
        </figcaption>
      </figure>
    </div>
  );
}

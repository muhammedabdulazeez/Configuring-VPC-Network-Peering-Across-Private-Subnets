import React, { useMemo, useState } from 'react';
import { Check, Copy, Maximize2 } from 'lucide-react';
import { LAB_PHASES, type EvidenceShot } from '../data/labData';
import { EvidenceLightbox } from './EvidenceLightbox';

export const LabWalkthrough: React.FC = () => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhases = useMemo(() => {
    if (selectedPhaseId === 'all') return LAB_PHASES;
    return LAB_PHASES.filter((p) => p.id === selectedPhaseId);
  }, [selectedPhaseId]);

  const allEvidence: EvidenceShot[] = useMemo(() => {
    return LAB_PHASES.flatMap((phase) => phase.evidence);
  }, []);

  const handleCopyCommands = async (phaseId: string, commands: string[]) => {
    try {
      await navigator.clipboard.writeText(commands.join('\n'));
      setCopiedId(phaseId);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const openShotInLightbox = (shotId: string) => {
    const idx = allEvidence.findIndex((s) => s.id === shotId);
    if (idx !== -1) setLightboxIndex(idx);
  };

  return (
    <section id="walkthrough" className="py-16 lg:py-24 border-t border-slate-200 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium tracking-wide text-blue-600 mb-2">
              Project Breakdown &amp; Evidence
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Four-Stage Lab Walkthrough
            </h2>
            <p className="mt-3 text-base text-slate-600 max-w-2xl">
              Descriptive engineering summaries, CLI commands, and captured Google Cloud Console
              verification across every task of the lab.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto"
            role="tablist"
            aria-label="Filter lab stages"
          >
            <button
              type="button"
              onClick={() => setSelectedPhaseId('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedPhaseId === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All 4 Stages
            </button>
            {LAB_PHASES.map((phase) => (
              <button
                key={phase.id}
                type="button"
                onClick={() => setSelectedPhaseId(phase.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedPhaseId === phase.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {phase.number}. {phase.id.charAt(0).toUpperCase() + phase.id.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-12">
          {visiblePhases.map((phase) => (
            <article
              key={phase.id}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden"
            >
              <div className="p-6 sm:p-8 border-b border-slate-100">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                  <div className="max-w-3xl">
                    <div className="text-xs font-medium text-slate-500 mb-2">
                      Stage {phase.number} · {phase.subtitle}
                    </div>
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900">
                      {phase.number}. {phase.title}
                    </h3>
                    <p className="mt-3 text-base text-slate-600 leading-relaxed">
                      {phase.summary}
                    </p>
                  </div>

                  <div className="lg:text-right shrink-0">
                    <div className="text-xs font-medium text-slate-500">Verified Outcome</div>
                    <div className="mt-1 text-sm font-mono font-medium text-slate-900 tabular-nums">
                      {phase.outcome}
                    </div>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-slate-100">
                  <div className="lg:col-span-6">
                    <h4 className="text-xs font-semibold tracking-wide text-slate-500 mb-3">
                      Key Takeaways
                    </h4>
                    <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                      {phase.keyTakeaways.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <span
                            className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-6">
                    <div className="flex items-center justify-between mb-2.5">
                      <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                        Equivalent gcloud &amp; SSH Commands
                      </h4>
                      <button
                        type="button"
                        onClick={() => handleCopyCommands(phase.id, phase.gcloudCommands)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedId === phase.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy Commands</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="rounded-lg bg-slate-950 text-slate-200 p-4 text-xs font-mono leading-relaxed overflow-x-auto">
                      <code>{phase.gcloudCommands.join('\n')}</code>
                    </pre>
                  </div>
                </div>
              </div>

              {/* Evidence Strip */}
              <div className="p-6 sm:p-8 bg-slate-50/70">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-semibold tracking-wide text-slate-500">
                    Captured Console &amp; Terminal Evidence ({phase.evidence.length})
                  </h4>
                  <span className="text-xs text-slate-500">Click any capture to inspect</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {phase.evidence.map((shot) => (
                    <button
                      key={shot.id}
                      type="button"
                      onClick={() => openShotInLightbox(shot.id)}
                      className="group text-left rounded-lg border border-slate-200 bg-white overflow-hidden hover:border-blue-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                        <img
                          src={shot.src}
                          alt={shot.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-200"
                        />
                        <span className="absolute top-2 right-2 p-1.5 rounded-md bg-slate-950/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                          <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                          {shot.timestamp}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900 line-clamp-1">
                          {shot.title}
                        </div>
                        <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {shot.caption}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <EvidenceLightbox
        shots={allEvidence}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </section>
  );
};

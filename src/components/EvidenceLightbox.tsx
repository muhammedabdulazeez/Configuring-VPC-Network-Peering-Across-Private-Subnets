import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { EvidenceShot } from '../data/labData';

interface EvidenceLightboxProps {
  shots: EvidenceShot[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export const EvidenceLightbox: React.FC<EvidenceLightboxProps> = ({
  shots,
  activeIndex,
  onClose,
  onChangeIndex,
}) => {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % shots.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + shots.length) % shots.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, shots.length, onClose, onChangeIndex]);

  if (activeIndex === null || !shots[activeIndex]) return null;

  const current = shots[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl rounded-xl bg-slate-900 border border-slate-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800">
          <div className="min-w-0">
            <p className="text-xs text-slate-400 tabular-nums">
              Capture {activeIndex + 1} of {shots.length} · Recorded at {current.timestamp}
            </p>
            <h3 className="text-sm sm:text-base font-semibold text-white truncate">
              {current.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative bg-slate-950 flex items-center justify-center max-h-[70vh] overflow-hidden">
          <img
            src={current.src}
            alt={current.title}
            referrerPolicy="no-referrer"
            className="max-h-[70vh] w-auto object-contain"
          />

          {shots.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex - 1 + shots.length) % shots.length)}
                aria-label="Previous screenshot"
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/90 text-white border border-slate-700 hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % shots.length)}
                aria-label="Next screenshot"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/90 text-white border border-slate-700 hover:bg-slate-800 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        <div className="px-5 py-4 bg-slate-900 border-t border-slate-800">
          <p className="text-sm text-slate-300 leading-relaxed">{current.caption}</p>
        </div>
      </div>
    </div>
  );
};

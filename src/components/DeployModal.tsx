import React, { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';

interface DeployModalProps {
  open: boolean;
  onClose: () => void;
}

const GIT_COMMANDS = `git init
git add .
git commit -m "feat: interactive GCP VPC peering showcase"
git branch -M main
git remote add origin https://github.com/<your-username>/gcp-vpc-peering-showcase.git
git push -u origin main`;

const VERCEL_COMMANDS = `npm i -g vercel
vercel --prod`;

export const DeployModal: React.FC<DeployModalProps> = ({ open, onClose }) => {
  const [copiedKey, setCopiedKey] = useState<'git' | 'vercel' | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const copyBlock = async (key: 'git' | 'vercel', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="GitHub and Vercel Deployment Guide"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-white border border-slate-200 overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Push to GitHub &amp; Host on Vercel
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Includes pre-configured vercel.json and Vite production build settings
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deploy guide"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-900">
                1. Push Project to GitHub
              </span>
              <button
                type="button"
                onClick={() => copyBlock('git', GIT_COMMANDS)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
              >
                {copiedKey === 'git' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="rounded-lg bg-slate-950 text-slate-100 p-4 text-xs font-mono leading-relaxed overflow-x-auto">
              <code>{GIT_COMMANDS}</code>
            </pre>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-900">
                2. Deploy Live to Vercel
              </span>
              <button
                type="button"
                onClick={() => copyBlock('vercel', VERCEL_COMMANDS)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
              >
                {copiedKey === 'vercel' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="rounded-lg bg-slate-950 text-slate-100 p-4 text-xs font-mono leading-relaxed overflow-x-auto">
              <code>{VERCEL_COMMANDS}</code>
            </pre>
            <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
              Or import your GitHub repository directly at vercel.com/new. Build command{' '}
              <span className="font-mono text-slate-900">npm run build</span> and output directory{' '}
              <span className="font-mono text-slate-900">dist</span> are already configured in{' '}
              <span className="font-mono text-slate-900">vercel.json</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

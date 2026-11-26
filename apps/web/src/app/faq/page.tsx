import type { Metadata } from 'next';
import { getLiveTools } from '@600tools/tool-registry';

export const metadata: Metadata = {
  title: 'FAQ & Platform Status',
  description: 'Frequently asked questions and live verified tool status on 900 Tools.',
};

export default function FaqPage() {
  const liveCount = getLiveTools().length;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-ivory">FAQ &amp; Platform Status</h1>
        <p className="mt-2 text-sm text-emerald-400">System Operational · {liveCount} Live Verified Tools</p>
      </div>
      <div className="space-y-4">
        <div className="rounded-2xl border hairline-border bg-surface p-5">
          <h2 className="font-heading text-base font-bold text-ivory">Do I need an account to use tools?</h2>
          <p className="mt-1 text-sm text-muted">No. All public utilities work immediately without login.</p>
        </div>
        <div className="rounded-2xl border hairline-border bg-surface p-5">
          <h2 className="font-heading text-base font-bold text-ivory">Why does the directory show {liveCount} verified tools?</h2>
          <p className="mt-1 text-sm text-muted">
            We only count and publish tools that pass our automated functional and output-validation tests.
            We never inflate live counts with &ldquo;Coming soon&rdquo; placeholders.
          </p>
        </div>
      </div>
    </div>
  );
}

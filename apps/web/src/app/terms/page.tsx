import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Use — 900 Tools by AnantGrow',
  description: 'Terms of Use for 900 Tools by AnantGrow (tools.anantgrow.com).',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="font-heading text-3xl font-extrabold text-ivory">Terms of Use</h1>

      <div className="space-y-4 rounded-2xl border hairline-border bg-surface p-6 text-sm text-muted leading-relaxed">
        <p>
          <strong className="text-ivory">900 Tools</strong> (by{' '}
          <a href="https://www.anantgrow.com/" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">AnantGrow</a>,
          hosted at <code className="font-mono text-gold">tools.anantgrow.com</code>) provides free, ad-free utilities &ldquo;as is&rdquo; for lawful personal, educational, and commercial workflows.
        </p>

        <h2 className="font-heading text-base font-bold text-ivory pt-1">1. Ownership of Your Data</h2>
        <p>
          You retain 100% ownership and copyright of all inputs, files, and generated outputs. Because processing occurs locally in your browser, AnantGrow never claims rights over or stores your content.
        </p>

        <h2 className="font-heading text-base font-bold text-ivory pt-1">2. Acceptable Use</h2>
        <p>
          Do not use any tool to process content you are not authorized to edit, or to attempt automated abuse, denial-of-service, or probing against third-party hosts.
        </p>

        <h2 className="font-heading text-base font-bold text-ivory pt-1">3. Informational Calculators</h2>
        <p>
          Financial, tax, health, and legal template tools provide estimates and starting drafts for informational purposes; always consult a qualified professional for statutory filings or medical decisions.
        </p>
      </div>

      <p className="text-xs text-muted">
        Need help? Contact{' '}
        <a href="mailto:tools@anantgrow.com" className="text-gold hover:underline">tools@anantgrow.com</a> or view our{' '}
        <Link href="/privacy" className="text-gold hover:underline">Privacy Policy</Link>.
      </p>
    </div>
  );
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Accessibility — 900 Tools by AnantGrow',
  description: 'Accessibility commitment and keyboard navigation for 900 Tools.',
};

export default function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="font-heading text-3xl font-extrabold text-ivory">Accessibility Statement</h1>
      <div className="space-y-3 rounded-2xl border hairline-border bg-surface p-6 text-sm text-muted leading-relaxed">
        <p>
          <strong className="text-ivory">900 Tools by AnantGrow</strong> is designed to be fast, readable, and accessible for everyone:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong className="text-ivory">Keyboard Navigation</strong>: Full keyboard support including <kbd className="rounded border hairline-border px-1.5 py-0.5 font-mono text-xs text-gold">Ctrl + K</kbd> global search and skip-to-content links.</li>
          <li><strong className="text-ivory">High-Contrast Themes</strong>: Both Dark (Obsidian &amp; Gold) and Light (Ivory &amp; Gold) themes are tuned for clear legibility.</li>
          <li><strong className="text-ivory">Reduced Motion</strong>: Respects your OS <code className="font-mono">prefers-reduced-motion</code> setting automatically.</li>
        </ul>
        <p className="pt-2">
          If you encounter any accessibility barrier, please email{' '}
          <a href="mailto:tools@anantgrow.com" className="text-gold hover:underline">tools@anantgrow.com</a>.
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, Keyboard, CheckCircle2, Puzzle, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: "Get Browser Extension — Anantgrow's Tools",
  description: "Download and install the Anantgrow's Tools Chrome/Edge extension with offline instant utilities and keyboard shortcuts.",
};

const EXTENSION_SHORTCUTS = [
  { keys: 'Ctrl + Shift + Y', action: "Open Anantgrow's Tools extension popup from any tab (Mac: Cmd + Shift + Y)" },
  { keys: '/', action: 'Focus the extension search bar' },
  { keys: 'Ctrl + Enter', action: 'Run the active tool immediately' },
  { keys: 'Ctrl + Shift + C', action: 'Copy the tool output to clipboard' },
  { keys: 'Esc', action: 'Return to the tool list or close shortcuts panel' },
  { keys: 'Alt + J', action: 'Quick-open JSON Formatter' },
  { keys: 'Alt + P', action: 'Quick-open Password Generator' },
  { keys: 'Alt + B', action: 'Quick-open Base64 Encode' },
  { keys: 'Alt + C', action: 'Quick-open Color Converter' },
  { keys: 'Alt + A', action: 'Quick-open Fake Address Generator' },
  { keys: 'Alt + N', action: 'Quick-open Fake Name Generator' },
];

const WEBSITE_SHORTCUTS = [
  { keys: 'Ctrl + K', action: 'Open global Quick Search Command Palette anywhere on the site (Mac: Cmd + K)' },
  { keys: 'Esc', action: 'Close Command Palette or modal dialogs' },
];

export default function ExtensionPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Hero */}
      <section className="rounded-3xl border hairline-border bg-surface p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
            <Puzzle className="h-3.5 w-3.5" />
            Chrome, Edge &amp; Brave (Manifest V3)
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-ivory sm:text-3xl">
            Anantgrow&apos;s Tools Browser Extension
          </h1>
          <p className="text-sm text-muted">
            Access 28+ instant text, developer, hash, color, and calculator tools offline right from your browser toolbar—plus 1-click access to all 900+ web tools.
          </p>
        </div>

        <a
          href="/anantgrow-tools-extension.zip"
          download="anantgrow-tools-extension.zip"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-6 text-sm font-bold text-gold-ink hover:bg-gold-hover transition-colors shadow-lg"
        >
          <Download className="h-4 w-4" />
          Download Extension (.zip)
        </a>
      </section>

      {/* Installation Guide */}
      <section className="rounded-2xl border hairline-border bg-surface/70 p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-ivory flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-gold" />
          How to Install (4 Simple Steps)
        </h2>
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            'Click "Download Extension (.zip)" above and extract the ZIP folder to a permanent location on your computer.',
            'Open chrome://extensions (or edge://extensions) in your browser address bar.',
            'Turn ON "Developer mode" using the toggle switch in the top-right corner.',
            'Click "Load unpacked" and select the extracted folder. Pin Anantgrow\'s Tools to your toolbar!',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3 rounded-xl border hairline-border bg-canvas/70 p-4 text-xs text-ivory/90">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/20 font-mono text-xs font-bold text-gold">
                {i + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Keyboard Shortcuts */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border hairline-border bg-surface/70 p-6 space-y-4">
          <h2 className="font-heading text-base font-bold text-ivory flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-gold" />
            Extension Keyboard Shortcuts
          </h2>
          <div className="space-y-2.5">
            {EXTENSION_SHORTCUTS.map((sc) => (
              <div key={sc.keys} className="flex items-start justify-between gap-3 rounded-xl border hairline-border bg-canvas/60 p-3 text-xs">
                <span className="text-muted leading-snug">{sc.action}</span>
                <kbd className="shrink-0 rounded border border-gold/40 bg-surface px-2 py-1 font-mono text-[11px] font-bold text-gold">
                  {sc.keys}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border hairline-border bg-surface/70 p-6 space-y-4">
          <h2 className="font-heading text-base font-bold text-ivory flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-gold" />
            Website Keyboard Shortcuts
          </h2>
          <div className="space-y-2.5">
            {WEBSITE_SHORTCUTS.map((sc) => (
              <div key={sc.keys} className="flex items-start justify-between gap-3 rounded-xl border hairline-border bg-canvas/60 p-3 text-xs">
                <span className="text-muted leading-snug">{sc.action}</span>
                <kbd className="shrink-0 rounded border border-gold/40 bg-surface px-2 py-1 font-mono text-[11px] font-bold text-gold">
                  {sc.keys}
                </kbd>
              </div>
            ))}
          </div>
          <div className="pt-2">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline">
              Back to Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
